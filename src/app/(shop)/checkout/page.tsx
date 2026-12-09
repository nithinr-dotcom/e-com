import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { razorpayEnabled } from "@/lib/server/razorpay";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="mb-10 font-serif text-5xl">Checkout</h1>
      <CheckoutForm onlineEnabled={razorpayEnabled()} codEnabled={site.codEnabled} />
    </div>
  );
}
