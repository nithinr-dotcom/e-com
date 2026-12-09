import "server-only";
import { revalidateTag } from "next/cache";
import { site } from "@/lib/site";
import { PRODUCTS_TAG } from "./catalog";
import { collections, type OrderDoc, type OrderItem } from "./db";

export type CartInput = { slug: string; optionValue?: string; qty: number }[];

export class CheckoutError extends Error {}

/** Re-prices a cart from the database. Never trust prices sent by the browser. */
export async function quoteCart(input: CartInput, method: OrderDoc["paymentMethod"]) {
  const { products } = await collections();
  const slugs = [...new Set(input.map((i) => i.slug))];
  const docs = await products.find({ slug: { $in: slugs }, active: { $ne: false } }).toArray();
  const bySlug = new Map(docs.map((d) => [d.slug, d]));

  const items: OrderItem[] = [];
  const wanted = new Map<string, number>();
  for (const line of input) {
    const p = bySlug.get(line.slug);
    if (!p) throw new CheckoutError("A product in your bag is no longer available.");
    if (p.option?.values?.length) {
      if (!line.optionValue || !p.option.values.includes(line.optionValue)) {
        throw new CheckoutError(`Please choose a valid ${p.option.name.toLowerCase()} for ${p.name}.`);
      }
    }
    wanted.set(p.slug, (wanted.get(p.slug) ?? 0) + line.qty);
    items.push({
      slug: p.slug,
      name: p.name,
      price: p.price,
      qty: line.qty,
      ...(p.option?.values?.length ? { optionName: p.option.name, optionValue: line.optionValue } : {}),
    });
  }
  for (const [slug, qty] of wanted) {
    const p = bySlug.get(slug)!;
    if ((p.stock ?? 0) < qty) {
      throw new CheckoutError(
        p.stock > 0 ? `Only ${p.stock} of ${p.name} left in stock.` : `${p.name} is sold out.`,
      );
    }
  }

  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;
  const codFee = method === "cod" ? site.codFee : 0;
  return { items, subtotal, shipping, codFee, total: subtotal + shipping + codFee };
}

export async function nextOrderNumber() {
  const { counters } = await collections();
  const res = await counters.findOneAndUpdate(
    { _id: "order" },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return `JA${1000 + (res?.seq ?? 1)}`;
}

/**
 * Decrements stock once per order. Each decrement only applies while enough
 * stock remains, so stock never goes negative; shortfalls are flagged on the order.
 */
async function commitStock(order: OrderDoc) {
  const { products, orders } = await collections();
  const claim = await orders.updateOne(
    { _id: order._id, stockCommitted: false },
    { $set: { stockCommitted: true, updatedAt: new Date() } },
  );
  if (claim.modifiedCount !== 1) return; // already done by another request

  let issue = false;
  for (const item of order.items) {
    const r = await products.updateOne(
      { slug: item.slug, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } },
    );
    if (r.modifiedCount !== 1) issue = true;
  }
  if (issue) await orders.updateOne({ _id: order._id }, { $set: { stockIssue: true } });
  revalidateTag(PRODUCTS_TAG, "max");
}

/** Marks a Razorpay order paid. Safe to call from both the checkout handler and the webhook. */
export async function markPaid(razorpayOrderId: string, paymentId: string) {
  const { orders } = await collections();
  const order = await orders.findOneAndUpdate(
    { "razorpay.orderId": razorpayOrderId, status: "pending_payment" },
    { $set: { status: "paid", "razorpay.paymentId": paymentId, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  const current = order ?? (await orders.findOne({ "razorpay.orderId": razorpayOrderId }));
  if (current && (current.status === "paid" || current.status === "shipped" || current.status === "delivered")) {
    await commitStock(current);
  }
  return current;
}

export async function confirmCodOrder(order: OrderDoc) {
  await commitStock(order);
}

export async function getOrderByPublicId(publicId: string) {
  const { orders } = await collections();
  return orders.findOne({ publicId });
}
