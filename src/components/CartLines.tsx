"use client";

import Link from "next/link";
import { removeLine, setCartOpen, setQty, type CartLine } from "@/lib/cart-store";
import { formatPrice } from "@/lib/site";
import { Icon } from "./Icon";
import { ProductArt } from "./ProductArt";

export function CartLines({ lines }: { lines: CartLine[] }) {
  return (
    <ul className="divide-y divide-line">
      {lines.map((line) => {
        return (
          <li key={line.key} className="flex gap-4 py-5">
            <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-cream">
              <ProductArt product={line.art} sizes="96px" />
            </div>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-2">
                <Link
                  href={`/products/${line.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="font-serif text-lg leading-tight hover:text-gold-dark"
                >
                  {line.name}
                </Link>
                <p className="text-sm">{formatPrice(line.price * line.qty)}</p>
              </div>
              {line.optionValue && (
                <p className="mt-1 text-xs text-muted">
                  {line.optionName}: {line.optionValue}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center border border-line">
                  <button
                    type="button"
                    className="p-2"
                    onClick={() => setQty(line.key, line.qty - 1)}
                    aria-label={`Decrease quantity of ${line.name}`}
                  >
                    <Icon name="minus" className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm" aria-live="polite">{line.qty}</span>
                  <button
                    type="button"
                    className="p-2"
                    onClick={() => setQty(line.key, line.qty + 1)}
                    aria-label={`Increase quantity of ${line.name}`}
                  >
                    <Icon name="plus" className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(line.key)}
                  className="text-xs uppercase tracking-[0.15em] text-muted underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
