import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { ProductArt } from "@/components/ProductArt";
import { getCategory, toArtInfo } from "@/lib/products";
import { requireAdmin } from "@/lib/server/auth";
import { toProduct } from "@/lib/server/catalog";
import { collections } from "@/lib/server/db";
import { formatPrice } from "@/lib/site";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireAdmin();
  const { products } = await collections();
  const list = (await products.find().sort({ createdAt: -1 }).toArray()).map(toProduct);

  return (
    <>
      <PageTitle action={<Link href="/admin/products/new" className="btn btn-dark">Add product</Link>}>Products</PageTitle>
      <table className="w-full border border-line bg-white text-sm">
        <thead className="bg-cream text-left text-xs uppercase tracking-[0.1em] text-muted">
          <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {list.map((p) => (
            <tr key={p.id} className="hover:bg-ivory">
              <td className="p-3">
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium hover:underline">
                  <span className="relative block h-12 w-10 shrink-0 overflow-hidden"><ProductArt product={toArtInfo(p)} sizes="40px" /></span>
                  {p.name}
                </Link>
              </td>
              <td className="p-3">{getCategory(p.category)?.name}</td>
              <td className="p-3">{formatPrice(p.price)}{p.compareAtPrice && <s className="ml-2 text-muted">{formatPrice(p.compareAtPrice)}</s>}</td>
              <td className={`p-3 ${p.stock === 0 ? "text-red-700" : p.stock <= 5 ? "text-amber-800" : ""}`}>{p.stock}</td>
              <td className="p-3 text-xs uppercase tracking-[0.08em]">{p.active ? "Live" : <span className="text-muted">Hidden</span>}</td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted">No products yet. Run <code>npm run db:seed</code> or add one.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
