import Link from "next/link";
import { categories } from "@/lib/products";
import { site } from "@/lib/site";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="mt-28 rounded-t-[3rem] bg-ink text-ivory">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="flex items-baseline gap-2"><span className="font-serif text-3xl tracking-[0.25em] uppercase">Jorzz</span><span className="font-script text-4xl text-rose">Aura</span></p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">{site.description}</p>
          <div className="mt-8 max-w-md">
            <p className="mb-3 text-sm text-ivory/80">Join the Aura list for new drops and 10% off your first order.</p>
            <Newsletter dark />
          </div>
        </div>
        <div>
          <p className="eyebrow !text-gold">Shop</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            <li><Link href="/shop" className="hover:text-ivory">Shop all</Link></li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="hover:text-ivory">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-gold">Help</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            <li><Link href="/care" className="hover:text-ivory">Care guide & FAQ</Link></li>
            <li><Link href="/about" className="hover:text-ivory">Our story</Link></li>
            <li><a href={`mailto:${site.email}`} className="hover:text-ivory">Contact us</a></li>
            <li><a href={site.instagram} className="hover:text-ivory" rel="noopener">Instagram</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10 px-4 py-6 text-center text-xs text-ivory/50">
        © {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
