"use client";

import Link from "next/link";
import { useEffect } from "react";
import { setCartOpen, useCart } from "@/lib/cart-store";
import { formatPrice, site } from "@/lib/site";
import { CartLines } from "./CartLines";
import { Icon } from "./Icon";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const left = site.freeShippingThreshold - subtotal;
  const pct = Math.min(100, (subtotal / site.freeShippingThreshold) * 100);
  return (
    <div>
      <p className="text-sm">
        {left > 0 ? (
          <>You&apos;re <strong>{formatPrice(left)}</strong> away from free shipping</>
        ) : (
          <>You&apos;ve unlocked <strong>free shipping</strong></>
        )}
      </p>
      <div className="mt-2 h-1 bg-line">
        <div className="h-full bg-gold-dark transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { open, lines, subtotal, count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-serif text-2xl">Your bag ({count})</h2>
          <button type="button" onClick={() => setCartOpen(false)} aria-label="Close bag" className="p-1" autoFocus>
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
            <p className="font-serif text-2xl">Your bag is empty</p>
            <Link href="/shop" className="btn btn-dark" onClick={() => setCartOpen(false)}>
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-6 py-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              <CartLines lines={lines} />
            </div>
            <div className="space-y-4 border-t border-line px-6 py-5">
              <div className="flex justify-between text-base">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-muted">Shipping and taxes calculated at checkout.</p>
              <Link href="/cart" className="btn btn-dark w-full" onClick={() => setCartOpen(false)}>
                View bag & checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
