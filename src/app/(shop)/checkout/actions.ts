"use server";

import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { site } from "@/lib/site";
import { collections, type OrderDoc } from "@/lib/server/db";
import { CheckoutError, confirmCodOrder, markPaid, nextOrderNumber, quoteCart } from "@/lib/server/orders";
import { createRazorpayOrder, razorpayEnabled, verifyPaymentSignature } from "@/lib/server/razorpay";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(120),
        optionValue: z.string().max(40).optional(),
        qty: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "Your bag is empty.")
    .max(30),
  customer: z.object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email."),
    phone: z
      .string()
      .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""))
      .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number.")),
  }),
  address: z.object({
    line1: z.string().trim().min(5, "Enter your address.").max(160),
    line2: z.string().trim().max(160).optional(),
    city: z.string().trim().min(2, "Enter your city.").max(60),
    state: z.string().trim().min(2, "Enter your state.").max(60),
    pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
  }),
  method: z.enum(["razorpay", "cod"]),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;

export type PlaceOrderResult =
  | { ok: false; error: string }
  | { ok: true; method: "cod"; publicId: string }
  | {
      ok: true;
      method: "razorpay";
      publicId: string;
      razorpayOrderId: string;
      keyId: string;
      amount: number;
    };

export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your details." };
  const data = parsed.data;

  if (data.method === "cod" && !site.codEnabled) return { ok: false, error: "Cash on delivery isn't available." };
  if (data.method === "razorpay" && !razorpayEnabled()) {
    return { ok: false, error: "Online payment isn't available right now." };
  }

  try {
    const quote = await quoteCart(data.items, data.method);
    const now = new Date();
    const order: OrderDoc = {
      _id: new ObjectId(),
      publicId: randomUUID(),
      number: await nextOrderNumber(),
      ...quote,
      customer: data.customer,
      address: { ...data.address, line2: data.address.line2 || undefined },
      paymentMethod: data.method,
      status: data.method === "cod" ? "confirmed" : "pending_payment",
      stockCommitted: false,
      createdAt: now,
      updatedAt: now,
    };

    if (data.method === "razorpay") {
      const rzp = await createRazorpayOrder(order.total * 100, order.number, { order: order.number });
      order.razorpay = { orderId: rzp.id };
      const { orders } = await collections();
      await orders.insertOne(order);
      return {
        ok: true,
        method: "razorpay",
        publicId: order.publicId,
        razorpayOrderId: rzp.id,
        keyId: rzp.keyId,
        amount: rzp.amount,
      };
    }

    const { orders } = await collections();
    await orders.insertOne(order);
    await confirmCodOrder(order);
    return { ok: true, method: "cod", publicId: order.publicId };
  } catch (err) {
    if (err instanceof CheckoutError) return { ok: false, error: err.message };
    console.error("placeOrder failed", err);
    return { ok: false, error: "Something went wrong placing your order. Please try again." };
  }
}

const confirmSchema = z.object({
  publicId: z.string().uuid(),
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

export async function confirmPayment(input: z.input<typeof confirmSchema>) {
  const parsed = confirmSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const };
  const { publicId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const { orders } = await collections();
  const order = await orders.findOne({ publicId }, { projection: { razorpay: 1 } });
  if (!order || order.razorpay?.orderId !== razorpay_order_id) return { ok: false as const };
  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return { ok: false as const };
  }
  await markPaid(razorpay_order_id, razorpay_payment_id);
  return { ok: true as const };
}
