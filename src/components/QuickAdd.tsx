"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart-store";
import type { ProductArtInfo } from "@/lib/products";
import { Icon } from "./Icon";

type Props = {
  slug: string;
  name: string;
  price: number;
  art: ProductArtInfo;
  option?: { name: string; values: string[] };
};

/**
 * Add to bag from a product card. Slides up on hover (desktop); on touch
 * screens a small + button opens it. Pieces with sizes show the sizes.
 */
export function QuickAdd({ slug, name, price, art, option }: Props) {
  const [open, setOpen] = useState(false);
  const add = (value?: string) => {
    addToCart({ slug, name, price, art, optionName: option?.name, optionValue: value });
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (option ? setOpen((o) => !o) : add())}
        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/95 shadow-sm transition-transform active:scale-95 lg:hidden"
        aria-label={`Quick add ${name}`}
        aria-expanded={option ? open : undefined}
      >
        <Icon name={open ? "close" : "plus"} className="h-4 w-4" />
      </button>
      <div
        className={`absolute inset-x-3 bottom-14 bg-ivory/95 lg:bottom-3 backdrop-blur transition-all duration-500 ease-[var(--ease-lux)] ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        } lg:pointer-events-none lg:visible lg:translate-y-3 lg:group-focus-within:pointer-events-auto lg:group-hover:pointer-events-auto lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 ${open ? "" : "invisible"}`}
      >
        {option ? (
          <div className="p-3">
            <p className="text-center text-[0.65rem] uppercase tracking-[0.18em] text-muted">Quick add · {option.name}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {option.values.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => add(v)}
                  className="min-w-10 border border-line px-2.5 py-1.5 text-xs transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
                  aria-label={`Add ${name}, ${option.name} ${v}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => add()}
            className="w-full py-3 text-[0.7rem] uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-ivory"
          >
            Quick add
          </button>
        )}
      </div>
    </>
  );
}
