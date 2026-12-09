import Link from "next/link";
import type { Filter } from "mongodb";
import { formatDate, PageTitle, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { collections, type OrderDoc } from "@/lib/server/db";
import { formatPrice } from "@/lib/site";

export const metadata = { title: "Orders" };

const filters: { key: string; label: string; query: Filter<OrderDoc> }[] = [
  { key: "all", label: "All", query: {} },
  { key: "to_ship", label: "To ship", query: { status: { $in: ["paid", "confirmed"] } } },
  { key: "shipped", label: "Shipped", query: { status: "shipped" } },
  { key: "delivered", label: "Delivered", query: { status: "delivered" } },
  { key: "pending_payment", label: "Unpaid", query: { status: "pending_payment" } },
  { key: "cancelled", label: "Cancelled", query: { status: "cancelled" } },
];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const key = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const filter = filters.find((f) => f.key === key) ?? filters[0];

  const query: Filter<OrderDoc> = { ...filter.query };
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ number: rx }, { "customer.name": rx }, { "customer.phone": rx }, { "customer.email": rx }];
  }

  const { orders } = await collections();
  const list = await orders.find(query).sort({ createdAt: -1 }).limit(200).toArray();

  return (
    <>
      <PageTitle>Orders</PageTitle>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/orders" : `/admin/orders?status=${f.key}`}
            className={`border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${f.key === filter.key ? "border-ink bg-ink text-ivory" : "border-line bg-white"}`}
          >
            {f.label}
          </Link>
        ))}
        <form className="ml-auto">
          {filter.key !== "all" && <input type="hidden" name="status" value={filter.key} />}
          <input name="q" defaultValue={q} placeholder="Search no., name, phone, email" aria-label="Search orders" className="w-64 border border-line bg-white px-3 py-1.5 text-sm" />
        </form>
      </div>
      <table className="w-full border border-line bg-white text-sm">
        <thead className="bg-cream text-left text-xs uppercase tracking-[0.1em] text-muted">
          <tr><th className="p-3">Order</th><th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3 text-right">Total</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {list.map((o) => (
            <tr key={o.publicId} className="hover:bg-ivory">
              <td className="p-3"><Link href={`/admin/orders/${o._id.toHexString()}`} className="font-medium hover:underline">{o.number}</Link></td>
              <td className="p-3 text-muted">{formatDate(o.createdAt)}</td>
              <td className="p-3">{o.customer.name}<span className="block text-xs text-muted">{o.customer.phone}</span></td>
              <td className="p-3 uppercase text-xs">{o.paymentMethod === "cod" ? "COD" : "Online"}</td>
              <td className="p-3"><StatusBadge status={o.status} />{o.stockIssue && <span className="ml-2 text-xs text-red-700">stock issue</span>}</td>
              <td className="p-3 text-right">{formatPrice(o.total)}</td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted">No orders found.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
