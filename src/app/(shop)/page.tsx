import Link from "next/link";
import { LayerStack } from "@/components/LayerStack";
import { Newsletter } from "@/components/Newsletter";
import { ProductArt } from "@/components/ProductArt";
import { ProductGrid } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Sparkle } from "@/components/Sparkle";
import { Tilt } from "@/components/Tilt";
import { Hero3D } from "@/components/three/Scenes";
import { categories } from "@/lib/products";
import { getBestsellers, getProducts } from "@/lib/server/catalog";

// SAMPLE copy. Replace with real reviews (e.g. from Judge.me or Google) before launch.
const testimonials = [
  { quote: "I've showered in my huggies every day for months and they still look brand new.", name: "Customer name", piece: "Everyday Huggie Hoops" },
  { quote: "Finally earrings that don't make my ears itch. The gold looks so expensive.", name: "Customer name", piece: "Classic Pearl Studs" },
  { quote: "Bought the Luna necklace as a gift and ended up ordering one for myself.", name: "Customer name", piece: "Luna Pendant Necklace" },
];

const ribbon = ["Anti-tarnish", "Hypoallergenic", "18K gold plated", "Made for everyday", "Gift-ready", "Kind to sensitive skin"];

const floatingTags = [
  { label: "Anti-tarnish", className: "left-[2%] top-[56%]", delay: 0 },
  { label: "18K gold plated", className: "right-[2%] top-[8%]", delay: 900 },
  { label: "Hypoallergenic", className: "bottom-[12%] right-[8%]", delay: 1800 },
];

export default async function Home() {
  const [all, bestsellers] = await Promise.all([getProducts(), getBestsellers()]);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="aura-bg relative overflow-hidden">
        <Sparkle className="absolute left-[8%] top-[18%] h-4 w-4 text-gold" />
        <Sparkle className="absolute left-[46%] top-[12%] h-3 w-3 text-rose" delay={800} />
        <Sparkle className="absolute bottom-[14%] left-[38%] h-5 w-5 text-gold" delay={1600} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pb-10 pt-10 sm:px-6 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[1fr_1.1fr] lg:pb-16">
          <div className="relative z-10 max-w-xl">
            <Reveal>
              <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.6rem] uppercase tracking-[0.14em] text-berry sm:text-[0.68rem] sm:tracking-[0.2em]">
                <Sparkle className="h-3 w-3 text-gold" /> Anti-tarnish · Hypoallergenic · 18K gold
              </p>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="mt-7 font-serif text-[3.4rem] leading-[0.98] tracking-tight sm:text-7xl lg:text-[5.4rem]">
                Jewellery that
                <br />
                feels like{" "}
                <span className="relative inline-block font-script text-[1.25em] font-normal leading-none text-berry">
                  you
                  <Sparkle className="absolute -right-6 -top-2 h-5 w-5 text-gold" delay={400} />
                </span>
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
                Little pieces of gold you&apos;ll never want to take off. Shower-ready, sensitive-skin kind and
                finished in warm <span className="text-gold-shimmer font-medium">18K gold</span>.
              </p>
            </Reveal>
            <Reveal delay={360}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/shop" className="btn btn-dark">Shop the collection</Link>
                <Link href="#bestsellers" className="btn btn-outline">Most loved</Link>
              </div>
            </Reveal>
          </div>

          <div className="relative h-[440px] sm:h-[540px] lg:h-[660px]">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.9),rgb(247_214_220/0.35)_55%,transparent_70%)]" />
            <Hero3D className="absolute -inset-y-[6%] -left-[16%] -right-[6%] [mask-image:radial-gradient(closest-side,black_74%,transparent)]" />
            {floatingTags.map((t) => (
              <div
                key={t.label}
                className={`glass pointer-events-none absolute hidden animate-float rounded-full px-4 py-2 text-xs tracking-wide sm:block ${t.className}`}
                style={{ animationDelay: `${t.delay}ms` }}
              >
                <span className="mr-1.5 text-gold">✦</span>
                {t.label}
              </div>
            ))}
            <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[0.65rem] uppercase tracking-[0.25em] text-muted">
              Drag to turn the ring
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Ribbon ---------- */}
      <div className="overflow-hidden border-y border-line bg-cream py-4" aria-label="Our promises">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {ribbon.map((r) => (
                <li key={r} className="flex items-center font-serif text-2xl italic text-ink/80">
                  <span className="px-8">{r}</span>
                  <span className="text-gold">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ---------- Categories ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <Reveal className="text-center">
          <p className="eyebrow">Shop by category</p>
          <h2 className="mt-3 font-serif text-5xl sm:text-6xl">
            Find your <span className="font-script text-[1.2em] text-berry">sparkle</span>
          </h2>
        </Reveal>
        <ul className="mt-14 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => {
            const cover = all.find((p) => p.category === c.slug);
            return (
              <Reveal as="li" key={c.slug} delay={i * 80}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <Tilt className="arch overflow-hidden bg-cream shadow-[0_24px_50px_-30px_rgb(156_79_90/0.5)]">
                    <div className="relative aspect-[3/4]">
                      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
                        {cover && <ProductArt product={cover} sizes="20vw" />}
                      </div>
                    </div>
                  </Tilt>
                  <p className="mt-4 text-center font-serif text-2xl transition-colors group-hover:text-berry">{c.name}</p>
                  <p className="text-center text-xs text-muted">{c.blurb}</p>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* ---------- Bestsellers ---------- */}
      <section id="bestsellers" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-28 sm:px-6">
        <Reveal className="mb-12 flex flex-col items-center gap-3 text-center">
          <p className="eyebrow">Most loved</p>
          <h2 className="font-serif text-5xl sm:text-6xl">
            Her <span className="font-script text-[1.2em] text-berry">favourites</span>
          </h2>
          <Link href="/shop" className="mt-2 text-xs uppercase tracking-[0.2em] underline decoration-rose underline-offset-8 hover:text-berry">
            View all
          </Link>
        </Reveal>
        <ProductGrid products={bestsellers.slice(0, 4)} />
      </section>

      {/* ---------- Layers ---------- */}
      <section className="mt-28 overflow-hidden bg-gradient-to-b from-cream to-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Why it never turns green</p>
            <h2 className="mt-3 font-serif text-5xl leading-tight sm:text-6xl">
              Three layers of <span className="text-gold-shimmer italic">lasting shine</span>
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Most fashion jewellery is brass with a thin wash of colour. Ours is built in layers, each with a
              job to do, so your favourite piece stays your favourite.
            </p>
            <Link href="/care" className="btn btn-outline mt-9">How to care for it</Link>
          </Reveal>
          <Reveal delay={150}>
            <LayerStack />
          </Reveal>
        </div>
      </section>

      {/* ---------- Testimonials ---------- */}
      <section className="relative mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <Reveal className="text-center">
          <p className="eyebrow">From our girls</p>
          <h2 className="mt-3 font-serif text-5xl sm:text-6xl">
            Worn every day, <span className="font-script text-[1.2em] text-berry">loved</span> for years
          </h2>
        </Reveal>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal as="li" key={i} delay={i * 120}>
              <figure className="glass h-full rounded-[2rem] p-8">
                <p className="tracking-[0.3em] text-gold" aria-label="5 out of 5 stars">★★★★★</p>
                <blockquote className="mt-4 font-serif text-2xl leading-snug">“{t.quote}”</blockquote>
                <figcaption className="mt-6 text-xs uppercase tracking-[0.15em] text-muted">
                  {t.name} · {t.piece}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ---------- Newsletter ---------- */}
      <section className="mx-auto max-w-5xl px-4 pt-24 sm:px-6">
        <Reveal>
          <div className="aura-bg relative overflow-hidden rounded-[2.5rem] border border-white px-6 py-16 text-center shadow-[0_30px_80px_-40px_rgb(156_79_90/0.5)] sm:px-16">
            <Sparkle className="absolute left-10 top-10 h-5 w-5 text-gold" />
            <Sparkle className="absolute bottom-12 right-14 h-4 w-4 text-rose" delay={1200} />
            <p className="eyebrow">Join the Aura list</p>
            <h2 className="mt-3 font-serif text-5xl">
              10% off your <span className="font-script text-[1.2em] text-berry">first</span> piece
            </h2>
            <p className="mt-4 text-muted">New drops, styling notes and members-only gifts. No spam, ever.</p>
            <div className="mx-auto mt-8 max-w-md">
              <Newsletter />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
