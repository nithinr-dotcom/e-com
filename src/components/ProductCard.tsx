import Link from "next/link";
import { toArtInfo, type Product } from "@/lib/products";
import { productImages } from "@/lib/renders";
import { formatPrice } from "@/lib/site";
import { ProductArt } from "./ProductArt";
import { QuickAdd } from "./QuickAdd";

const stoneLabel: Record<string, string> = {
  pearl: "Pearl",
  zircon: "Zircon",
  emerald: "Emerald",
  ruby: "Ruby",
};

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  const hasAlt = productImages(product).length > 1;
  const soldOut = product.stock <= 0;
  const badge = soldOut
    ? "Sold out"
    : product.isNew
      ? "New"
      : onSale
        ? `${Math.round((1 - product.price / product.compareAtPrice!) * 100)}% off`
        : product.bestseller
          ? "Bestseller"
          : null;

  return (
    <div className="group relative">
      <div className="img-fade relative aspect-[4/5] overflow-hidden bg-cream">
        <Link href={`/products/${product.slug}`} className="absolute inset-0" tabIndex={-1} aria-hidden>
          <div className="relative h-full w-full transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]">
            <ProductArt product={product} priority={priority} />
          </div>
          {hasAlt && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-[var(--ease-lux)] group-hover:opacity-100">
              <ProductArt product={product} variant={1} />
            </div>
          )}
        </Link>
        {badge && (
          <span
            className={`pointer-events-none absolute left-3 top-3 px-2 py-1 text-[0.62rem] uppercase tracking-[0.16em] ${
              soldOut ? "bg-line text-muted" : onSale && !product.isNew ? "bg-ink text-ivory" : "bg-ivory/90 text-ink"
            }`}
          >
            {badge}
          </span>
        )}
        {!soldOut && (
          <QuickAdd
            slug={product.slug}
            name={product.name}
            price={product.price}
            art={toArtInfo(product)}
            option={product.option}
          />
        )}
      </div>
      <Link href={`/products/${product.slug}`} className="mt-4 block">
        <h3 className="font-serif text-[1.2rem] leading-snug">{product.name}</h3>
        <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-muted">
          18K gold plated{product.stone && stoneLabel[product.stone] ? ` · ${stoneLabel[product.stone]}` : ""}
        </p>
        <p className="mt-2 text-sm">
          <span>{formatPrice(product.price)}</span>
          {onSale && <s className="ml-2 text-muted">{formatPrice(product.compareAtPrice!)}</s>}
        </p>
      </Link>
    </div>
  );
}

export function ProductGrid({ products, cols = 4 }: { products: Product[]; cols?: 2 | 3 | 4 }) {
  const lg = cols === 2 ? "lg:grid-cols-2" : cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 ${lg}`}>
      {products.map((p, i) => (
        <ProductCard key={p.slug} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

/** Horizontal, swipeable row of cards (scroll-snap), used for carousels. */
export function ProductRow({ products }: { products: Product[] }) {
  return (
    <>
      {products.map((p) => (
        <li key={p.slug} className="w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-[calc((100%-4.5rem)/4)]">
          <ProductCard product={p} />
        </li>
      ))}
    </>
  );
}
