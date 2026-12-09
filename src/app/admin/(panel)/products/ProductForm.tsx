"use client";

import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { BottleImage } from "@/components/shop/BottleImage";
import type { ProductInput } from "@/lib/validation";
import { deleteProduct, saveProduct, uploadPhoto } from "../../actions";
import { inputClass, primaryButton, secondaryButton } from "../../ui";

type VariantRow = { key: string; id?: string; label: string; price: string; inStock: boolean };

export interface ProductFormValues {
  id: string | null;
  name: string;
  categoryId: string;
  description: string;
  abv: string;
  image: string;
  active: boolean;
  variants: { id?: string; label: string; price: number; inStock: boolean }[];
}

let rowCounter = 0;
const newKey = () => `row-${++rowCounter}`;

export function ProductForm({
  initial,
  categories,
  currency,
}: {
  initial: ProductFormValues;
  categories: { id: string; name: string; slug: string }[];
  currency: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [rows, setRows] = useState<VariantRow[]>(() =>
    initial.variants.map((v) => ({ key: newKey(), id: v.id, label: v.label, price: v.price ? String(v.price) : "", inStock: v.inStock })),
  );
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => {
    setSaved(false);
    setValues((v) => ({ ...v, [key]: value }));
  };
  const setRow = (key: string, patch: Partial<VariantRow>) => {
    setSaved(false);
    setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };
  const moveRow = (index: number, dir: -1 | 1) =>
    setRows((all) => {
      const copy = [...all];
      [copy[index], copy[index + dir]] = [copy[index + dir], copy[index]];
      return copy;
    });

  const categorySlug = categories.find((c) => c.id === values.categoryId)?.slug ?? "";

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    const result = await uploadPhoto(form);
    setUploading(false);
    if (result.ok) set("image", result.path);
    else setError(result.error);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const input: ProductInput = {
      name: values.name,
      categoryId: values.categoryId,
      description: values.description,
      abv: values.abv,
      image: values.image,
      active: values.active,
      variants: rows.map((r) => ({ id: r.id, label: r.label, price: Number(r.price.replace(/[,\s]/g, "")), inStock: r.inStock })),
    };
    startTransition(async () => {
      const result = await saveProduct(values.id, input);
      if (!result.ok) return setError(result.error);
      setSaved(true);
      if (!values.id) router.replace(`/admin/products/${result.id}?created=1`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="border border-line bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="font-medium">Product name</span>
              <input value={values.name} onChange={(e) => set("name", e.target.value)} required maxLength={80} placeholder="e.g. Johnnie Walker Black Label" className={inputClass} />
            </label>
            <label className="block">
              <span className="font-medium">Category</span>
              <select value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)} required className={inputClass}>
                <option value="" disabled>
                  Choose...
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-medium">
                Strength badge <span className="font-normal text-muted">(optional)</span>
              </span>
              <input value={values.abv} onChange={(e) => set("abv", e.target.value)} maxLength={20} placeholder="40% ABV" className={inputClass} />
            </label>
            <label className="block sm:col-span-2">
              <span className="font-medium">
                Short description <span className="font-normal text-muted">(optional)</span>
              </span>
              <input value={values.description} onChange={(e) => set("description", e.target.value)} maxLength={400} className={inputClass} />
            </label>
          </div>
        </section>

        <section className="border border-line bg-white p-5">
          <h2 className="font-display text-[20px] uppercase">Sizes & prices ({currency})</h2>
          <p className="text-[14px] text-muted">The first size in stock is selected on the shop card.</p>
          <ul className="mt-4 space-y-3">
            {rows.map((row, index) => (
              <li key={row.key} className="flex flex-wrap items-end gap-3 border-b border-line pb-3">
                <label className="block min-w-[120px] flex-1">
                  <span className="text-[14px] font-medium">Size</span>
                  <input value={row.label} onChange={(e) => setRow(row.key, { label: e.target.value })} required maxLength={30} placeholder="750 ml" className={inputClass} />
                </label>
                <label className="block min-w-[120px] flex-1">
                  <span className="text-[14px] font-medium">Price</span>
                  <input
                    value={row.price}
                    onChange={(e) => setRow(row.key, { price: e.target.value })}
                    required
                    inputMode="numeric"
                    pattern="[0-9][0-9,\s]*"
                    placeholder="62000"
                    className={inputClass}
                  />
                </label>
                <label className="flex h-[46px] items-center gap-2">
                  <input type="checkbox" checked={row.inStock} onChange={(e) => setRow(row.key, { inStock: e.target.checked })} className="size-4 accent-flame" />
                  In stock
                </label>
                <div className="flex h-[46px] items-center gap-1">
                  <button type="button" aria-label="Move size up" disabled={index === 0} onClick={() => moveRow(index, -1)} className="border border-line p-1.5 disabled:opacity-30">
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move size down"
                    disabled={index === rows.length - 1}
                    onClick={() => moveRow(index, 1)}
                    className="border border-line p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove size"
                    disabled={rows.length === 1}
                    onClick={() => setRows((all) => all.filter((r) => r.key !== row.key))}
                    className="border border-line p-1.5 text-red-700 disabled:opacity-30"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setRows((all) => [...all, { key: newKey(), label: "", price: "", inStock: true }])}
            className={`${secondaryButton} mt-4`}
            disabled={rows.length >= 10}
          >
            <Plus className="size-4" /> Add size
          </button>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-36">
        <section className="border border-line bg-white p-5">
          <h2 className="font-display text-[20px] uppercase">Photo</h2>
          <div className="mt-3">
            <BottleImage src={values.image} alt="" category={categorySlug} />
          </div>
          <p className="mt-2 text-[13px] text-muted">Square photos on a light background look best. JPG, PNG or WebP up to 6 MB.</p>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} className={secondaryButton}>
              <ImagePlus className="size-4" /> {uploading ? "Uploading..." : values.image ? "Change" : "Upload"}
            </button>
            {values.image && (
              <button type="button" onClick={() => set("image", "")} className={secondaryButton}>
                Remove
              </button>
            )}
          </div>
        </section>

        <section className="border border-line bg-white p-5">
          <label className="flex items-center gap-2 font-medium">
            <input type="checkbox" checked={values.active} onChange={(e) => set("active", e.target.checked)} className="size-4 accent-flame" />
            Show in shop
          </label>
          {error && (
            <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-red-800">
              {error}
            </p>
          )}
          {saved && !error && (
            <p role="status" className="mt-4 border border-green-300 bg-green-50 px-3 py-2 text-green-900">
              Saved
            </p>
          )}
          <button type="submit" disabled={pending || uploading} className={`${primaryButton} mt-4 w-full`}>
            {pending ? "Saving..." : values.id ? "Save changes" : "Add product"}
          </button>
          {values.id && (
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (confirm(`Delete ${values.name}? This can't be undone.`)) startTransition(() => deleteProduct(values.id!));
              }}
              className="mt-3 w-full py-2 text-[14px] text-red-700 hover:underline"
            >
              Delete product
            </button>
          )}
        </section>
      </aside>
    </form>
  );
}
