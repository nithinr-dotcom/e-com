import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/server/auth";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
];

async function Gate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      {/* Phones: a top bar with a scrollable nav row. md+: a sticky sidebar. */}
      <aside className="sticky top-0 z-20 flex shrink-0 flex-col bg-ink text-ivory md:h-dvh md:w-56 lg:w-60">
        <div className="flex items-center justify-between gap-4 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6 md:py-6">
          <p className="font-serif text-lg tracking-[0.2em] uppercase md:text-xl">
            Jorzz <span className="text-gold">Aura</span>
          </p>
          <form action={logout} className="md:hidden">
            <button type="submit" className="px-1 py-2 text-xs text-ivory/70 underline underline-offset-4 hover:text-ivory">Sign out</button>
          </form>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible md:px-3 md:pb-0">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 px-3 py-2.5 text-sm text-ivory/80 hover:bg-ivory/10 hover:text-ivory md:py-2">
              {n.label}
            </Link>
          ))}
          {process.env.SITE_URL && (
            <a href={process.env.SITE_URL} className="shrink-0 px-3 py-2.5 text-sm text-ivory/60 hover:text-ivory md:py-2">View store ↗</a>
          )}
        </nav>
        <form action={logout} className="mt-auto hidden border-t border-ivory/10 p-6 text-xs text-ivory/60 md:block">
          <p className="truncate">{admin.email}</p>
          <button type="submit" className="mt-2 underline underline-offset-4 hover:text-ivory">Sign out</button>
        </form>
      </aside>
      <div className="min-w-0 flex-1 bg-ivory px-4 pb-10 pt-6 sm:px-6 md:p-8 lg:p-10">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-muted">Loading…</p>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
