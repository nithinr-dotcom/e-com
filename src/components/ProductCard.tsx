import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/site";
import { ProductArt } from "./ProductArt";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";

export function ProductCard({ product }: { product: Product }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <Tilt className="arch overflow-hidden bg-cream shadow-[0_24px_50px_-30px_rgb(156_79_90/0.55)]">
        <div className="relative aspect-[4/5]">
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.06]">
            <ProductArt product={product} />
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {product.isNew && <span className="glass rounded-full px-3 py-1 text-[0.62rem] uppercase tracking-[0.16em]">New</span>}
            {onSale && <span className="rounded-full bg-berry px-3 py-1 text-[0.62rem] uppercase tracking-[0.16em] text-ivory">Sale</span>}
            {product.stock <= 0 && <span className="glass rounded-full px-3 py-1 text-[0.62rem] uppercase tracking-[0.16em]">Sold out</span>}
          </div>
        </div>
      </Tilt>
      <div className="mt-5 space-y-1 text-center">
        <h3 className="font-serif text-[1.35rem] leading-tight transition-colors group-hover:text-berry">{product.name}</h3>
        <p className="text-[0.82rem] text-muted">{product.short}</p>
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
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-4">
      {products.map((p, i) => (
        <Reveal key={p.slug} delay={(i % 4) * 90}>
          <ProductCard product={p} />
        </Reveal>
      ))}
    </div>
  );
}
