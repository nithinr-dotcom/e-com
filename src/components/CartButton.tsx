"use client";

import { setCartOpen, useCart } from "@/lib/cart-store";
import { Icon } from "./Icon";

export function CartButton() {
  const { count } = useCart();
  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      className="relative p-2 transition-colors hover:text-gold-dark"
      aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <Icon name="bag" className="h-6 w-6" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-dark px-1 text-[0.65rem] text-ivory">
          {count}
        </span>
      )}
    </button>
  );
}
