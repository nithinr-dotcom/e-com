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
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col bg-ink text-ivory md:w-60">
        <p className="px-6 py-6 font-serif text-xl tracking-[0.2em] uppercase">
          Jorzz <span className="text-gold">Aura</span>
        </p>
        <nav className="flex gap-1 px-3 md:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="px-3 py-2 text-sm text-ivory/80 hover:bg-ivory/10 hover:text-ivory">
              {n.label}
            </Link>
          ))}
          {process.env.SITE_URL && (
            <a href={process.env.SITE_URL} className="px-3 py-2 text-sm text-ivory/60 hover:text-ivory">View store ↗</a>
          )}
        </nav>
        <form action={logout} className="mt-auto hidden border-t border-ivory/10 p-6 text-xs text-ivory/60 md:block">
          <p className="truncate">{admin.email}</p>
          <button type="submit" className="mt-2 underline underline-offset-4 hover:text-ivory">Sign out</button>
        </form>
      </aside>
      <div className="flex-1 overflow-x-auto bg-ivory p-6 md:p-10">{children}</div>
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
