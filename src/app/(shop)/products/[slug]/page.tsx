import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/AddToCart";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductArt";
import { ProductGrid } from "@/components/ProductCard";
import { Promises } from "@/components/Promises";
import { Product3D } from "@/components/three/Scenes";
import { getCategory, toArtInfo } from "@/lib/products";
import { getProduct, getProducts, getRelated } from "@/lib/server/catalog";
import { formatPrice, site } from "@/lib/site";

// Prerender every product at build time. Products added later in the admin
// render on first request. Cache Components needs at least one entry.
export async function generateStaticParams() {
  const products = await getProducts();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  return { title: product.name, description: product.description };
}

function Accordion({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="border-b border-line py-4" open={open}>
      <summary className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
        {title}
        <Icon name="chevron" className="chevron h-4 w-4 transition-transform" />
      </summary>
      <div className="pt-4 text-sm leading-relaxed text-muted">{children}</div>
    </details>
  );
}

// The page shell is shared by every product link (instant navigation); the
// product itself streams in from the cached catalogue inside <Suspense>.
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6" aria-busy="true" aria-label="Loading product">
      <div className="mb-8 h-3 w-56 rounded-full bg-line" />
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="aspect-square rounded-[2.5rem] bg-cream" />
        <div className="space-y-5">
          <div className="h-12 w-3/4 rounded-full bg-line" />
          <div className="h-6 w-40 rounded-full bg-line" />
          <div className="h-20 w-full rounded-3xl bg-cream" />
          <div className="h-12 w-full rounded-full bg-line" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetails({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const category = getCategory(product.category)!;
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;

  // Structured data so Google can show price and availability in results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: site.currency,
      availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.15em] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/collections/${category.slug}`} className="hover:text-ink">{category.name}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="grid grid-cols-2 gap-4">
          <div className="aura-bg relative col-span-2 aspect-square overflow-hidden rounded-[2.5rem] border border-white shadow-[0_30px_70px_-40px_rgb(156_79_90/0.55)]">
            <Product3D product={product} className="absolute inset-0 [mask-image:radial-gradient(closest-side,black_82%,transparent)]" />
            <p className="glass pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-[0.65rem] uppercase tracking-[0.22em] text-muted">
              ✦ Drag to turn · 3D preview
            </p>
          </div>
          <div className="arch relative aspect-[4/5] overflow-hidden">
            <ProductArt product={product} priority sizes="(min-width: 1024px) 27vw, 50vw" />
          </div>
          <div className="arch relative aspect-[4/5] overflow-hidden">
            <ProductArt product={product} variant={1} sizes="(min-width: 1024px) 27vw, 50vw" />
          </div>
        </div>

        <div className="lg:sticky lg:top-32 lg:self-start">
          {product.isNew && <p className="eyebrow mb-3">✦ New arrival</p>}
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-xl">
            {formatPrice(product.price)}
            {onSale && (
              <>
                <s className="ml-3 text-base text-muted">{formatPrice(product.compareAtPrice!)}</s>
                <span className="ml-3 rounded-full bg-blush px-3 py-1 align-middle text-xs uppercase tracking-[0.12em] text-berry">
                  Save {Math.round((1 - product.price / product.compareAtPrice!) * 100)}%
                </span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>
          <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

          <div className="mt-8">
            <AddToCart
              slug={product.slug}
              name={product.name}
              price={product.price}
              stock={product.stock}
              art={toArtInfo(product)}
              option={product.option}
            />
          </div>

          <div className="mt-6">
            <Promises compact />
          </div>

          <div className="mt-8 border-t border-line">
            <Accordion title="Details & materials" open>
              <ul className="list-disc space-y-1 pl-5">
                {product.details.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </Accordion>
            <Accordion title="Care">
              Wipe with a soft cloth after wearing. Store in the Jorzz Aura pouch, away from other
              pieces. It&apos;s anti-tarnish, but skipping harsh chemicals and chlorine keeps the
              shine longest. <Link href="/care" className="underline underline-offset-4">Full care guide</Link>
            </Accordion>
            <Accordion title="Shipping & returns">
              Free shipping on orders over {formatPrice(site.freeShippingThreshold)}. Dispatched within
              1–2 business days. Easy 7-day returns on unworn pieces in original packaging.
            </Accordion>
          </div>
        </div>
      </div>

      <section className="pt-24">
        <h2 className="mb-12 text-center font-serif text-5xl">You may also <span className="font-script text-[1.2em] text-berry">love</span></h2>
        <ProductGrid products={await getRelated(product)} />
      </section>
    </div>
  );
}
