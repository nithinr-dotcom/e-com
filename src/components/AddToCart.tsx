"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart-store";
import type { ProductArtInfo } from "@/lib/products";

type Props = {
  slug: string;
  name: string;
  price: number;
  stock: number;
  art: ProductArtInfo;
  option?: { name: string; values: string[] };
};

export function AddToCart({ slug, name, price, stock, art, option }: Props) {
  const [choice, setChoice] = useState(option?.values[0]);

  return (
    <div className="space-y-6">
      {option && (
        <fieldset>
          <legend className="mb-3 text-xs uppercase tracking-[0.18em]">
            {option.name}: <span className="text-muted">{choice}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((v) => (
              <label
                key={v}
                className={`cursor-pointer rounded-full border px-5 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${
                  choice === v ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name={`${slug}-option`}
                  value={v}
                  checked={choice === v}
                  onChange={() => setChoice(v)}
                  className="sr-only"
                />
                {v}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {stock > 0 ? (
        <button
          type="button"
          className="btn btn-dark w-full"
          onClick={() =>
            addToCart({ slug, name, price, art, optionName: option?.name, optionValue: option ? choice : undefined })
          }
        >
          Add to bag
        </button>
      ) : (
        <button type="button" className="btn w-full cursor-not-allowed bg-line text-muted" disabled aria-disabled>
          Sold out
        </button>
      )}
      {stock > 0 && stock <= 5 && <p className="text-center text-xs text-gold-dark">Only {stock} left</p>}
    </div>
  );
}
