"use client";

import { keepFormSubmit } from "./useKeepForm";
import Link from "next/link";
import { useActionState } from "react";
import { saveProduct } from "@/app/admin/actions";
import { categories, type Product } from "@/lib/products";

const input = "mt-1.5 w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold-dark";
const label = "block text-xs uppercase tracking-[0.12em] text-muted";

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const p = product;

  return (
    <form onSubmit={keepFormSubmit(action)} className="max-w-3xl space-y-6 pb-20 sm:pb-0">
      {p && <input type="hidden" name="id" value={p.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Name<input name="name" required defaultValue={p?.name} className={input} /></label>
        <label className={label}>Slug (URL)<input name="slug" defaultValue={p?.slug} placeholder="auto from name" className={input} /></label>
        <label className={label}>
          Category
          <select name="category" defaultValue={p?.category ?? "necklaces"} className={input}>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className={label}>Stock<input name="stock" type="number" min={0} required defaultValue={p?.stock ?? 0} className={input} /></label>
        <label className={label}>Price (₹)<input name="price" type="number" min={1} required defaultValue={p?.price} className={input} /></label>
        <label className={label}>Compare-at price (₹)<input name="compareAtPrice" type="number" min={1} defaultValue={p?.compareAtPrice} placeholder="optional, shows as sale" className={input} /></label>
      </div>

      <label className={label}>Short description<input name="short" required maxLength={140} defaultValue={p?.short} className={input} /></label>
      <label className={label}>Description<textarea name="description" required rows={4} defaultValue={p?.description} className={input} /></label>
      <label className={label}>Details (one per line)<textarea name="details" rows={5} defaultValue={p?.details.join("\n")} className={input} /></label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Option name<input name="optionName" defaultValue={p?.option?.name} placeholder="Size, Length…" className={input} /></label>
        <label className={label}>Option values (comma separated)<input name="optionValues" defaultValue={p?.option?.values.join(", ")} placeholder="6, 7, 8, 9" className={input} /></label>
        <label className={label}>
          Stone (for placeholder art)
          <select name="stone" defaultValue={p?.stone ?? "none"} className={input}>
            {["none", "pearl", "zircon", "emerald", "ruby"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className={label}>Background tint<input name="tint" type="color" defaultValue={p?.tint ?? "#f4ede3"} className={`${input} h-10 p-1`} /></label>
      </div>

      <label className={label}>Image URL<input name="image" defaultValue={p?.image} placeholder="/products/name.jpg or https://…" className={input} /></label>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Visible in store</label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="bestseller" defaultChecked={p?.bestseller} /> Bestseller</label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="isNew" defaultChecked={p?.isNew} /> New arrival</label>
      </div>

      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-10 flex gap-3 border-t border-line bg-ivory/95 px-4 pt-3 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <button type="submit" disabled={pending} className="btn btn-dark flex-1 disabled:opacity-60 sm:flex-none">
          {pending ? "Saving…" : p ? "Save changes" : "Create product"}
        </button>
        <Link href="/admin/products" className="btn btn-outline">Cancel</Link>
      </div>
    </form>
  );
}
