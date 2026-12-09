"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { confirmPayment, placeOrder, type CheckoutInput } from "@/app/(shop)/checkout/actions";
import { clearCart, useCart } from "@/lib/cart-store";
import { formatPrice, site } from "@/lib/site";
import { ProductArt } from "./ProductArt";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open(): void; on(event: string, cb: (e: { error?: { description?: string } }) => void): void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load Razorpay. Check your connection."));
    document.body.appendChild(s);
  });
}

const input = "w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-gold-dark";

export function CheckoutForm({ onlineEnabled, codEnabled }: { onlineEnabled: boolean; codEnabled: boolean }) {
  const { lines, subtotal } = useCart();
  const router = useRouter();
  const [method, setMethod] = useState<"razorpay" | "cod">(onlineEnabled ? "razorpay" : "cod");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (lines.length === 0) {
    return (
      <div className="border border-line p-12 text-center">
        <p className="font-serif text-2xl">Your bag is empty</p>
        <Link href="/shop" className="btn btn-dark mt-6">Start shopping</Link>
      </div>
    );
  }

  const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;
  const codFee = method === "cod" ? site.codFee : 0;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const payload: CheckoutInput = {
      items: lines.map((l) => ({ slug: l.slug, optionValue: l.optionValue, qty: l.qty })),
      customer: { name: get("name"), email: get("email"), phone: get("phone") },
      address: {
        line1: get("line1"),
        line2: get("line2"),
        city: get("city"),
        state: get("state"),
        pincode: get("pincode"),
      },
      method,
    };

    try {
      const res = await placeOrder(payload);
      if (!res.ok) {
        setError(res.error);
        setBusy(false);
        return;
      }
      if (res.method === "cod") {
        clearCart();
        router.push(`/orders/${res.publicId}`);
        return;
      }

      await loadRazorpay();
      const rzp = new window.Razorpay!({
        key: res.keyId,
        amount: res.amount,
        currency: "INR",
        name: site.name,
        order_id: res.razorpayOrderId,
        prefill: { name: payload.customer.name, email: payload.customer.email, contact: payload.customer.phone },
        theme: { color: "#2a2320" },
        handler: async (r: RazorpayResponse) => {
          const v = await confirmPayment({ publicId: res.publicId, ...r });
          clearCart();
          // Even if this check fails (e.g. network), the webhook will still mark the order paid.
          if (!v.ok) console.warn("Payment verification pending; the webhook will confirm it.");
          router.push(`/orders/${res.publicId}`);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", (ev) => {
        setError(ev.error?.description ?? "Payment failed. Please try again.");
        setBusy(false);
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="mb-4 font-serif text-2xl">Contact</legend>
          <input name="name" autoComplete="name" required placeholder="Full name" aria-label="Full name" className={input} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="email" type="email" autoComplete="email" required placeholder="Email" aria-label="Email" className={input} />
            <input name="phone" type="tel" autoComplete="tel" required placeholder="Mobile number" aria-label="Mobile number" className={input} />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-4 font-serif text-2xl">Delivery address</legend>
          <input name="line1" autoComplete="address-line1" required placeholder="House no., street, area" aria-label="Address line 1" className={input} />
          <input name="line2" autoComplete="address-line2" placeholder="Landmark (optional)" aria-label="Address line 2" className={input} />
          <div className="grid gap-4 sm:grid-cols-3">
            <input name="city" autoComplete="address-level2" required placeholder="City" aria-label="City" className={input} />
            <input name="state" autoComplete="address-level1" required placeholder="State" aria-label="State" className={input} />
            <input name="pincode" autoComplete="postal-code" inputMode="numeric" required placeholder="PIN code" aria-label="PIN code" className={input} />
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-4 font-serif text-2xl">Payment</legend>
          <div className="space-y-3">
            {onlineEnabled && (
              <label className={`flex cursor-pointer items-center gap-3 border p-4 ${method === "razorpay" ? "border-ink" : "border-line"}`}>
                <input type="radio" name="method" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} />
                <span>
                  <span className="block text-sm font-medium">Pay online</span>
                  <span className="block text-xs text-muted">UPI, cards, netbanking, wallets via Razorpay</span>
                </span>
              </label>
            )}
            {codEnabled && (
              <label className={`flex cursor-pointer items-center gap-3 border p-4 ${method === "cod" ? "border-ink" : "border-line"}`}>
                <input type="radio" name="method" checked={method === "cod"} onChange={() => setMethod("cod")} />
                <span>
                  <span className="block text-sm font-medium">Cash on delivery</span>
                  <span className="block text-xs text-muted">
                    {site.codFee > 0 ? `${formatPrice(site.codFee)} COD fee applies` : "Pay when it arrives"}
                  </span>
                </span>
              </label>
            )}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit space-y-5 bg-cream p-6 lg:sticky lg:top-32">
        <h2 className="font-serif text-2xl">Order summary</h2>
        <ul className="space-y-4">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3 text-sm">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden">
                <ProductArt product={l.art} sizes="56px" />
              </div>
              <div className="flex-1">
                <p>{l.name} × {l.qty}</p>
                {l.optionValue && <p className="text-xs text-muted">{l.optionName}: {l.optionValue}</p>}
              </div>
              <p>{formatPrice(l.price * l.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? formatPrice(shipping) : "Free"}</dd></div>
          {codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{formatPrice(codFee)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
            <dt>Total</dt><dd>{formatPrice(subtotal + shipping + codFee)}</dd>
          </div>
        </dl>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy || (!onlineEnabled && !codEnabled)} className="btn btn-dark w-full disabled:opacity-60">
          {busy ? "Please wait…" : method === "cod" ? "Place order" : "Pay now"}
        </button>
        <p className="text-xs text-muted">Prices and stock are confirmed when you place the order.</p>
      </aside>
    </form>
  );
}
