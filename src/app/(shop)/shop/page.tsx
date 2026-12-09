import type { Metadata } from "next";
import { CollectionView } from "@/components/CollectionView";
import { getProducts } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Shop all jewellery",
  description: "Anti-tarnish, hypoallergenic, 18K gold plated necklaces, earrings, rings, bracelets and anklets.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <header className="mb-10 text-center">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Shop all</h1>
      </header>
      <CollectionView products={products} />
    </div>
  );
}
