import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/site";
import { ProductArt } from "./ProductArt";

export function ProductCard({ product }: { product: Product }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
          <ProductArt product={product} />
        </div>
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {product.isNew && <span className="bg-ivory px-2 py-1 text-[0.65rem] uppercase tracking-[0.15em]">New</span>}
          {product.stock <= 0 && <span className="bg-line px-2 py-1 text-[0.65rem] uppercase tracking-[0.15em]">Sold out</span>}
          {onSale && <span className="bg-ink px-2 py-1 text-[0.65rem] uppercase tracking-[0.15em] text-ivory">Sale</span>}
        </div>
      </div>
      <div className="mt-4 space-y-1">
        <h3 className="font-serif text-xl leading-tight">{product.name}</h3>
        <p className="text-sm text-muted">{product.short}</p>
        <p className="text-sm">
          <span className="font-medium">{formatPrice(product.price)}</span>
          {onSale && <s className="ml-2 text-muted">{formatPrice(product.compareAtPrice!)}</s>}
        </p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
