import Link from "next/link";
import { categories } from "@/lib/products";
import { formatPrice, site } from "@/lib/site";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";

export const navLinks = [
  { href: "/shop", label: "Shop all" },
  ...categories.slice(0, 4).map((c) => ({ href: `/collections/${c.slug}`, label: c.name })),
  { href: "/care", label: "Care" },
  { href: "/about", label: "Our story" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-1 ${className}`}>
      <span className="font-serif text-[1.6rem] tracking-[0.28em] uppercase">Jorzz</span>
      <span className="font-script text-[2.1rem] leading-none text-berry">Aura</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30">
      <div className="bg-gradient-to-r from-[#f3d3d6] via-[#f9e7cc] to-[#f3d3d6] px-4 py-2 text-center text-[0.68rem] uppercase tracking-[0.22em] text-ink">
        ✦ Free shipping over {formatPrice(site.freeShippingThreshold)} · Anti-tarnish promise on every piece ✦
      </div>
      <div className="border-b border-white/60 bg-ivory/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center lg:hidden">
            <MobileMenu links={navLinks} />
          </div>
          <Link href="/" aria-label={`${site.name} home`}>
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-[0.74rem] uppercase tracking-[0.16em]">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded-full px-3.5 py-2 transition-colors hover:bg-blush/70 hover:text-berry">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
