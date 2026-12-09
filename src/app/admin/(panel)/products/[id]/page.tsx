import { ObjectId } from "mongodb";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { toProduct } from "@/lib/server/catalog";
import { collections } from "@/lib/server/db";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const { products } = await collections();
  const doc = await products.findOne({ _id: new ObjectId(id) });
  if (!doc) notFound();
  const product = toProduct(doc);

  return (
    <>
      <Link href="/admin/products" className="text-xs uppercase tracking-[0.12em] text-muted hover:text-ink">← Products</Link>
      <PageTitle>{product.name}</PageTitle>
      <ProductForm product={product} />
    </>
  );
}
