import Link from "next/link";
import { formatDate, PageTitle, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { collections } from "@/lib/server/db";
import { formatPrice } from "@/lib/site";

export const metadata = { title: "Dashboard" };

const COUNTED = ["paid", "confirmed", "shipped", "delivered"] as const;

export default async function Dashboard() {
  await requireAdmin();
  const { orders, products } = await collections();

  const [revenue, toShip, lowStock, recent] = await Promise.all([
    orders
      .aggregate<{ total: number; count: number }>([
        { $match: { status: { $in: [...COUNTED] } } },
        { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } },
      ])
      .toArray(),
    orders.countDocuments({ status: { $in: ["paid", "confirmed"] } }),
    products.find({ active: { $ne: false }, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).toArray(),
    orders.find().sort({ createdAt: -1 }).limit(8).toArray(),
  ]);

  const stats = [
    { label: "Revenue (placed orders)", value: formatPrice(revenue[0]?.total ?? 0) },
    { label: "Orders", value: String(revenue[0]?.count ?? 0) },
    { label: "Ready to ship", value: String(toShip), href: "/admin/orders?status=to_ship" },
    { label: "Low stock", value: String(lowStock.length), href: "/admin/products" },
  ];

  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label} className="border border-line bg-white p-4 sm:p-5">
            <p className="text-[0.68rem] uppercase tracking-[0.1em] text-muted sm:text-xs sm:tracking-[0.12em]">{s.label}</p>
            <p className="mt-2 font-serif text-2xl sm:text-3xl">
              {s.href ? <Link href={s.href} className="hover:text-gold-dark">{s.value}</Link> : s.value}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-8 sm:mt-10 xl:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="mb-4 font-serif text-2xl">Recent orders</h2>
          <table className="w-full border border-line bg-white text-sm">
            <tbody className="divide-y divide-line">
              {recent.map((o) => (
                <tr key={o.publicId}>
                  <td className="p-3"><Link href={`/admin/orders/${o._id.toHexString()}`} className="font-medium underline-offset-4 hover:underline">{o.number}</Link></td>
                  <td className="p-3">{o.customer.name}<span className="block text-xs text-muted sm:hidden">{formatDate(o.createdAt)}</span></td>
                  <td className="hidden p-3 text-muted sm:table-cell">{formatDate(o.createdAt)}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="whitespace-nowrap p-3 text-right">{formatPrice(o.total)}</td>
                </tr>
              ))}
              {recent.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="mb-4 font-serif text-2xl">Low stock</h2>
          <ul className="divide-y divide-line border border-line bg-white text-sm">
            {lowStock.map((p) => (
              <li key={p.slug} className="flex justify-between gap-4 p-3">
                <Link href={`/admin/products/${p._id.toHexString()}`} className="hover:underline">{p.name}</Link>
                <span className={p.stock === 0 ? "text-red-700" : "text-muted"}>{p.stock}</span>
              </li>
            ))}
            {lowStock.length === 0 && <li className="p-6 text-center text-muted">All stocked up.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
