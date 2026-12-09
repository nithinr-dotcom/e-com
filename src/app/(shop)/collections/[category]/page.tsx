import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionView } from "@/components/CollectionView";
import { categories, getCategory } from "@/lib/products";
import { getProductsByCategory } from "@/lib/server/catalog";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[category]">): Promise<Metadata> {
  const category = getCategory((await params).category);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.blurb}. Anti-tarnish, hypoallergenic and 18K gold plated.`,
  };
}

export default function CollectionPage({ params }: PageProps<"/collections/[category]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <Suspense fallback={<div className="mx-auto h-40 max-w-md animate-pulse rounded-3xl bg-cream" aria-busy="true" />}>
        <Collection params={params} />
      </Suspense>
    </div>
  );
}

async function Collection({ params }: { params: Promise<{ category: string }> }) {
  const category = getCategory((await params).category);
  if (!category) notFound();
  return (
    <>
      <header className="mb-10 text-center">
        <p className="eyebrow">{category.blurb}</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-6xl">{category.name}</h1>
      </header>
      <CollectionView products={await getProductsByCategory(category.slug)} active={category.slug} />
    </>
  );
}
