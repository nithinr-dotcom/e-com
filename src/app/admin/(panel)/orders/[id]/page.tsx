import { ObjectId } from "mongodb";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderUpdateForm } from "@/components/admin/OrderUpdateForm";
import { formatDate, PageTitle, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { collections } from "@/lib/server/db";
import { formatPrice } from "@/lib/site";

export const metadata = { title: "Order" };

export default async function OrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const { orders } = await collections();
  const o = await orders.findOne({ _id: new ObjectId(id) });
  if (!o) notFound();

  return (
    <>
      <Link href="/admin/orders" className="text-xs uppercase tracking-[0.12em] text-muted hover:text-ink">← Orders</Link>
      <PageTitle action={<StatusBadge status={o.status} />}>Order {o.number}</PageTitle>
      <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="border border-line bg-white p-6">
            <h2 className="font-serif text-2xl">Items</h2>
            <table className="mt-4 w-full text-sm">
              <tbody className="divide-y divide-line">
                {o.items.map((i) => (
                  <tr key={`${i.slug}-${i.optionValue}`}>
                    <td className="py-2">{i.name}{i.optionValue && <span className="text-muted"> · {i.optionName}: {i.optionValue}</span>}</td>
                    <td className="py-2 text-muted">{formatPrice(i.price)} × {i.qty}</td>
                    <td className="py-2 text-right">{formatPrice(i.price * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(o.shipping)}</dd></div>
              {o.codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{formatPrice(o.codFee)}</dd></div>}
              <div className="flex justify-between font-medium"><dt>Total</dt><dd>{formatPrice(o.total)}</dd></div>
            </dl>
          </section>
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="border border-line bg-white p-6 text-sm leading-relaxed">
              <h2 className="mb-3 font-serif text-2xl">Customer</h2>
              {o.customer.name}<br />
              <a href={`tel:${o.customer.phone}`} className="underline">{o.customer.phone}</a><br />
              <a href={`mailto:${o.customer.email}`} className="underline">{o.customer.email}</a>
            </div>
            <div className="border border-line bg-white p-6 text-sm leading-relaxed">
              <h2 className="mb-3 font-serif text-2xl">Ship to</h2>
              {o.address.line1}<br />
              {o.address.line2 && <>{o.address.line2}<br /></>}
              {o.address.city}, {o.address.state} {o.address.pincode}
            </div>
          </section>
          <section className="border border-line bg-white p-6 text-sm">
            <h2 className="mb-3 font-serif text-2xl">Payment</h2>
            <p>{o.paymentMethod === "cod" ? "Cash on delivery" : "Razorpay"}</p>
            {o.razorpay && (
              <p className="mt-1 font-mono text-xs text-muted">
                order {o.razorpay.orderId}{o.razorpay.paymentId && <> · payment {o.razorpay.paymentId}</>}
              </p>
            )}
            <p className="mt-1 text-muted">Placed {formatDate(o.createdAt)} · updated {formatDate(o.updatedAt)}</p>
            {o.stockIssue && <p className="mt-2 text-red-700">Some items were out of stock when this order was confirmed. Check inventory.</p>}
          </section>
        </div>
        <aside className="h-fit border border-line bg-white p-6">
          <OrderUpdateForm
            id={o._id.toHexString()}
            status={o.status}
            carrier={o.tracking?.carrier}
            trackingNumber={o.tracking?.number}
          />
        </aside>
      </div>
    </>
  );
}
