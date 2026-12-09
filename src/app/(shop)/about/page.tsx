import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { getProducts } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Our story",
  description: "Why we started Jorzz Aura: beautiful gold jewellery that lasts, and is kind to every skin type.",
};

// Replace this copy with your own founder story.
export default async function AboutPage() {
  const product = (await getProducts()).find((p) => p.category === "necklaces");
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden">
          {product && <ProductArt product={product} sizes="(min-width: 1024px) 50vw, 100vw" />}
        </div>
        <div className="max-w-xl">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight sm:text-6xl">
            Jewellery that keeps up with you
          </h1>
          <div className="mt-6 space-y-4 leading-relaxed text-muted">
            <p>
              Jorzz Aura began with a simple frustration: pretty pieces that turned green in a week, and
              earrings that left our ears sore. Fine gold was beautiful but out of reach for everyday wear.
            </p>
            <p>
              So we set out to make the in-between. Pieces with the warmth of 18K gold, built on a
              hypoallergenic base and sealed against tarnish, at prices that let you build a collection.
            </p>
            <p>
              Every design is made to be worn daily: to work, to the gym, to dinner and back again.
            </p>
          </div>
          <Link href="/shop" className="btn btn-dark mt-8">Explore the collection</Link>
        </div>
      </div>
    </div>
  );
}
