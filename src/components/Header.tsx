import Link from "next/link";
import { categories } from "@/lib/products";
import { formatPrice, site } from "@/lib/site";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";

export const navLinks = [
  { href: "/shop", label: "Shop all" },
  ...categories.slice(0, 4).map((c) => ({ href: `/collections/${c.slug}`, label: c.name })),
  { href: "/care", label: "Care guide" },
  { href: "/about", label: "Our story" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur">
      <div className="bg-ink px-4 py-2 text-center text-[0.7rem] uppercase tracking-[0.2em] text-ivory">
        Free shipping over {formatPrice(site.freeShippingThreshold)} · Anti-tarnish promise on every piece
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2 lg:hidden">
          <MobileMenu links={navLinks} />
        </div>
        <Link href="/" className="font-serif text-2xl tracking-[0.25em] uppercase">
          Jorzz <span className="text-gold-dark">Aura</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.78rem] uppercase tracking-[0.16em]">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-gold-dark">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <CartButton />
      </div>
    </header>
  );
}
