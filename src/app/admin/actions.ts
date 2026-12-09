"use server";

import { ObjectId } from "mongodb";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/password";
import { categorySlugs, type CategorySlug } from "@/lib/products";
import { assertAdminHost, requireAdmin } from "@/lib/server/auth";
import { PRODUCTS_TAG } from "@/lib/server/catalog";
import { collections, type OrderStatus, type ProductDoc } from "@/lib/server/db";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession } from "@/lib/session-token";

export type FormState = { error?: string } | undefined;

// ---- Auth ------------------------------------------------------------------

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
let dummyHash: Promise<string> | undefined;

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertAdminHost();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fail = { error: "Incorrect email or password." };
  if (!email || !password) return fail;

  const { admins } = await collections();
  const admin = await admins.findOne({ email });
  if (!admin) {
    // Spend the same time as a real check so emails can't be probed by timing.
    await verifyPassword(password, await (dummyHash ??= hashPassword("not-a-real-password")));
    return fail;
  }
  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    return { error: `Too many attempts. Try again in ${LOCK_MINUTES} minutes.` };
  }
  if (!(await verifyPassword(password, admin.passwordHash))) {
    const attempts = (admin.failedLogins ?? 0) + 1;
    await admins.updateOne(
      { _id: admin._id },
      attempts >= MAX_ATTEMPTS
        ? { $set: { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } }
        : { $set: { failedLogins: attempts } },
    );
    return fail;
  }

  await admins.updateOne({ _id: admin._id }, { $set: { failedLogins: 0 }, $unset: { lockedUntil: "" } });
  (await cookies()).set(SESSION_COOKIE, await signSession(admin._id.toHexString(), admin.email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---- Products --------------------------------------------------------------

const csv = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);
const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);
const optionalNumber = z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().int().positive().optional());

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only use lowercase letters, numbers and dashes."),
  category: z.enum(categorySlugs as [CategorySlug, ...CategorySlug[]]),
  price: z.coerce.number().int().positive("Price must be greater than 0."),
  compareAtPrice: optionalNumber,
  stock: z.coerce.number().int().min(0),
  short: z.string().trim().min(2, "Short description is required.").max(140),
  description: z.string().trim().min(2, "Description is required.").max(2000),
  details: z.string().transform(lines),
  optionName: z.string().trim().max(30),
  optionValues: z.string().transform(csv),
  stone: z.enum(["none", "pearl", "zircon", "emerald", "ruby"]),
  tint: z.string().regex(/^#[0-9a-f]{6}$/i, "Tint must be a hex colour like #f4ede3."),
  image: z.string().trim().max(500).refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Image must be a /path or https URL."),
  bestseller: z.boolean(),
  isNew: z.boolean(),
  active: z.boolean(),
});

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const get = (k: string) => String(formData.get(k) ?? "");
  const id = get("id");
  const parsed = productSchema.safeParse({
    name: get("name"),
    slug: get("slug") || slugify(get("name")),
    category: get("category"),
    price: get("price"),
    compareAtPrice: get("compareAtPrice"),
    stock: get("stock") || "0",
    short: get("short"),
    description: get("description"),
    details: get("details"),
    optionName: get("optionName"),
    optionValues: get("optionValues"),
    stone: get("stone") || "none",
    tint: get("tint") || "#f4ede3",
    image: get("image"),
    bestseller: formData.get("bestseller") === "on",
    isNew: formData.get("isNew") === "on",
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { optionName, optionValues, compareAtPrice, image, ...rest } = parsed.data;
  if (compareAtPrice && compareAtPrice <= rest.price) {
    return { error: "Compare-at price must be higher than the price (or left empty)." };
  }
  if (optionValues.length && !optionName) return { error: "Give the option a name, e.g. Size." };

  const doc: Omit<ProductDoc, "_id" | "createdAt"> = {
    ...rest,
    compareAtPrice,
    image: image || undefined,
    option: optionValues.length ? { name: optionName, values: optionValues } : undefined,
    updatedAt: new Date(),
  };

  const { products } = await collections();
  const clash = await products.findOne({ slug: doc.slug }, { projection: { _id: 1 } });
  if (clash && clash._id.toHexString() !== id) return { error: `Another product already uses the slug "${doc.slug}".` };

  if (id) {
    if (!ObjectId.isValid(id)) return { error: "Unknown product." };
    await products.updateOne({ _id: new ObjectId(id) }, { $set: doc });
  } else {
    await products.insertOne({ ...doc, _id: new ObjectId(), createdAt: new Date() });
  }
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

// ---- Orders ----------------------------------------------------------------

const orderUpdateSchema = z.object({
  id: z.string().refine((v) => ObjectId.isValid(v)),
  status: z.enum(["pending_payment", "paid", "confirmed", "shipped", "delivered", "cancelled"]),
  carrier: z.string().trim().max(40),
  trackingNumber: z.string().trim().max(60),
});

export async function updateOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = orderUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    carrier: formData.get("carrier") ?? "",
    trackingNumber: formData.get("trackingNumber") ?? "",
  });
  if (!parsed.success) return { error: "Invalid update." };
  const { id, status, carrier, trackingNumber } = parsed.data;
  const { orders, products } = await collections();
  const _id = new ObjectId(id);

  const before = await orders.findOneAndUpdate(
    { _id },
    {
      $set: {
        status: status as OrderStatus,
        tracking: { carrier: carrier || undefined, number: trackingNumber || undefined },
        updatedAt: new Date(),
      },
    },
  );
  if (!before) return { error: "Order not found." };

  // Cancelling an order whose stock was taken puts the stock back, once.
  if (status === "cancelled" && before.status !== "cancelled" && before.stockCommitted) {
    const claim = await orders.updateOne({ _id, stockCommitted: true }, { $set: { stockCommitted: false } });
    if (claim.modifiedCount === 1) {
      await Promise.all(before.items.map((i) => products.updateOne({ slug: i.slug }, { $inc: { stock: i.qty } })));
      updateTag(PRODUCTS_TAG);
    }
  }
  return { error: undefined };
}
