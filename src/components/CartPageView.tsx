"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { formatPrice, site } from "@/lib/site";
import { FreeShippingBar } from "./CartDrawer";
import { CartLines } from "./CartLines";

export function CartPageView() {
  const { lines, subtotal } = useCart();

  if (lines.length === 0) {
    return (
      <div className="border border-line p-12 text-center">
        <p className="font-serif text-2xl">Your bag is empty</p>
        <Link href="/shop" className="btn btn-dark mt-6">Start shopping</Link>
      </div>
    );
  }

  const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <div className="border-t border-line">
        <CartLines lines={lines} />
      </div>
      <aside className="h-fit space-y-4 bg-cream p-6">
        <FreeShippingBar subtotal={subtotal} />
        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
            <dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn btn-dark w-full">
          Checkout
        </Link>
        <p className="text-xs text-muted">UPI, cards and cash on delivery available.</p>
      </aside>
    </div>
  );
}
