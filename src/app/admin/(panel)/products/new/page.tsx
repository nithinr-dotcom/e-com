import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/products" className="text-xs uppercase tracking-[0.12em] text-muted hover:text-ink">← Products</Link>
      <PageTitle>New product</PageTitle>
      <ProductForm />
    </>
  );
}
