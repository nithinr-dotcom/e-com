import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { ProductGrid } from "@/components/ProductCard";
import { Promises } from "@/components/Promises";
import { Newsletter } from "@/components/Newsletter";
import { categories } from "@/lib/products";
import { getBestsellers, getProducts } from "@/lib/server/catalog";

// SAMPLE copy. Replace with real reviews (e.g. from Judge.me or Google) before launch.
const testimonials = [
  { quote: "I've showered in my huggies every day for months and they still look brand new.", name: "Customer name", piece: "Everyday Huggie Hoops" },
  { quote: "Finally earrings that don't make my ears itch. The gold looks so expensive.", name: "Customer name", piece: "Classic Pearl Studs" },
  { quote: "Bought the Luna necklace as a gift and ended up ordering one for myself.", name: "Customer name", piece: "Luna Pendant Necklace" },
];

export default async function Home() {
  const all = await getProducts();
  const bestsellers = await getBestsellers();
  // Hero uses the first three bestsellers (or any products) from the database.
  const hero = [...bestsellers, ...all].slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="max-w-xl">
          <p className="eyebrow">Anti-tarnish · Hypoallergenic · 18K gold plated</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Gold that stays. <em className="text-gold-dark">Glow</em> that lasts.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Everyday jewellery you can shower, sweat and sleep in, made kind to sensitive skin and
            finished in rich 18K gold.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-dark">Shop the collection</Link>
            <Link href="#bestsellers" className="btn btn-outline">Bestsellers</Link>
          </div>
        </div>
        {hero.length === 3 && (
        <div className="grid grid-cols-5 grid-rows-6 gap-3 sm:gap-4" style={{ aspectRatio: "5 / 5" }}>
          <div className="relative col-span-3 row-span-6 overflow-hidden">
            <ProductArt product={hero[0]} priority sizes="(min-width: 1024px) 30vw, 60vw" />
          </div>
          <div className="relative col-span-2 row-span-3 overflow-hidden">
            <ProductArt product={hero[1]} priority sizes="(min-width: 1024px) 20vw, 40vw" />
          </div>
          <div className="relative col-span-2 row-span-3 overflow-hidden">
            <ProductArt product={hero[2]} priority sizes="(min-width: 1024px) 20vw, 40vw" />
          </div>
        </div>
        )}
      </section>

      {/* Promises */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Our promise">
        <Promises />
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="text-center">
          <p className="eyebrow">Shop by category</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Find your everyday piece</h2>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => {
            const cover = all.find((p) => p.category === c.slug);
            return (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-full bg-cream">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-110">
                      {cover && <ProductArt product={cover} sizes="20vw" />}
                    </div>
                  </div>
                  <p className="mt-4 text-center font-serif text-2xl group-hover:text-gold-dark">{c.name}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bestsellers */}
      <section id="bestsellers" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-24 sm:px-6">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Most loved</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Bestsellers</h2>
          </div>
          <Link href="/shop" className="text-xs uppercase tracking-[0.18em] underline underline-offset-8">View all</Link>
        </div>
        <ProductGrid products={bestsellers.slice(0, 4)} />
      </section>

      {/* What it's made of */}
      <section className="mt-24 bg-cream">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Why it doesn&apos;t tarnish</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Three layers of lasting shine</h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Ordinary fashion jewellery is brass with a thin wash of colour, which is why it turns
              green. Ours is built in layers, each with a job to do.
            </p>
            <Link href="/care" className="btn btn-outline mt-8">Read the care guide</Link>
          </div>
          <ol className="space-y-4">
            {[
              ["01", "Hypoallergenic base", "316L stainless steel core: strong, nickel-free and lead-free, so it's safe for sensitive skin."],
              ["02", "18K gold plating", "A thick layer of real 18K gold gives the warm, rich colour of fine jewellery."],
              ["03", "Anti-tarnish seal", "A clear protective coat locks the gold in against water, sweat and perfume."],
            ].map(([n, title, text]) => (
              <li key={n} className="flex gap-6 bg-ivory p-6">
                <span className="font-serif text-4xl text-gold-dark">{n}</span>
                <div>
                  <h3 className="font-serif text-2xl">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="text-center">
          <p className="eyebrow">From our community</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Worn every day, loved for years</h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <li key={i} className="border border-line p-8">
              <p className="text-gold-dark" aria-label="5 out of 5 stars">★★★★★</p>
              <blockquote className="mt-4 font-serif text-2xl leading-snug">“{t.quote}”</blockquote>
              <p className="mt-6 text-xs uppercase tracking-[0.15em] text-muted">{t.name} · {t.piece}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-3xl px-4 pt-24 text-center sm:px-6">
        <p className="eyebrow">The Aura list</p>
        <h2 className="mt-3 font-serif text-4xl sm:text-5xl">10% off your first order</h2>
        <p className="mt-4 text-muted">New drops, styling notes and members-only offers. No spam, ever.</p>
        <div className="mx-auto mt-8 max-w-md">
          <Newsletter />
        </div>
      </section>
    </>
  );
}
