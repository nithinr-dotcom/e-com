"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, type CategorySlug, type Product } from "@/lib/products";
import { ProductGrid } from "./ProductCard";

const sorts = {
  featured: { label: "Featured", fn: () => 0 },
  "price-asc": { label: "Price: low to high", fn: (a: Product, b: Product) => a.price - b.price },
  "price-desc": { label: "Price: high to low", fn: (a: Product, b: Product) => b.price - a.price },
  new: { label: "New arrivals", fn: (a: Product, b: Product) => Number(!!b.isNew) - Number(!!a.isNew) },
};

type SortKey = keyof typeof sorts;

export function CollectionView({ products, active }: { products: Product[]; active?: CategorySlug }) {
  const [sort, setSort] = useState<SortKey>("featured");
  const sorted = useMemo(() => [...products].sort(sorts[sort].fn), [products, sort]);

  const chip = (isActive: boolean) =>
    `rounded-full border px-4 py-2 text-xs uppercase tracking-[0.15em] transition-colors ${
      isActive ? "border-ink bg-ink text-ivory" : "border-line bg-white/60 hover:border-berry hover:text-berry"
    }`;

  return (
    <>
      <div className="mb-12 flex flex-col gap-4 py-2 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          <Link href="/shop" className={chip(!active)} aria-current={!active ? "page" : undefined}>All</Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              className={chip(active === c.slug)}
              aria-current={active === c.slug ? "page" : undefined}
            >
              {c.name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted">{products.length} pieces</span>
          <label htmlFor="sort" className="sr-only">Sort by</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-line bg-white/70 px-4 py-2"
          >
            {Object.entries(sorts).map(([k, s]) => (
              <option key={k} value={k}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>
      <ProductGrid products={sorted} />
    </>
  );
}
