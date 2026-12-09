"use client";

import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Trash2, X } from "lucide-react";
import { useActionState, useRef, useState, useTransition } from "react";
import { createCategory, deleteCategory, moveCategory, setCategoryImage, updateCategory, uploadPhoto } from "../../actions";
import { Notice, inputClass, primaryButton, secondaryButton } from "../../ui";

type Category = { id: string; name: string; slug: string; active: boolean; image: string; products: number };

export function CategoryRow({ category, first, last }: { category: Category; first: boolean; last: boolean }) {
  const router = useRouter();
  const [name, setName] = useState(category.name);
  const [active, setActive] = useState(category.active);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const dirty = name.trim() !== category.name || active !== category.active;
  const fileInput = useRef<HTMLInputElement>(null);

  function onPhoto(file: File | undefined) {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    run(async () => {
      const uploaded = await uploadPhoto(form);
      if (!uploaded.ok) return uploaded;
      return setCategoryImage(category.id, uploaded.path);
    });
    if (fileInput.current) fileInput.current.value = "";
  }

  const run = (fn: () => Promise<{ ok: boolean; error?: string } | void>) =>
    startTransition(async () => {
      setError("");
      const result = await fn();
      if (result && !result.ok) setError(result.error ?? "Something went wrong");
      router.refresh();
    });

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative h-[50px] w-[80px] shrink-0 overflow-hidden border border-line bg-[#efeae2]">
          {category.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={category.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-[11px] text-muted">No photo</span>
          )}
        </div>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
        <button type="button" disabled={pending} onClick={() => fileInput.current?.click()} aria-label={`${category.image ? "Change" : "Upload"} photo for ${category.name}`} className="border border-line p-1.5 disabled:opacity-30">
          <ImagePlus className="size-4" />
        </button>
        {category.image && (
          <button type="button" disabled={pending} onClick={() => confirm(`Remove the ${category.name} photo?`) && run(() => setCategoryImage(category.id, ""))} aria-label={`Remove photo for ${category.name}`} className="border border-line p-1.5 disabled:opacity-30">
            <X className="size-4" />
          </button>
        )}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label="Category name" className={`${inputClass} mt-0 max-w-[260px]`} />
        <span className="text-[14px] text-muted">
          /{category.slug} · {category.products} product{category.products === 1 ? "" : "s"}
        </span>
        <label className="flex items-center gap-1.5 text-[14px]">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-flame" />
          Show in shop
        </label>
        <div className="ml-auto flex items-center gap-1">
          {dirty && (
            <button type="button" disabled={pending} onClick={() => run(() => updateCategory(category.id, name, active))} className={`${secondaryButton} h-[36px]`}>
              Save
            </button>
          )}
          <button type="button" aria-label="Move up" disabled={first || pending} onClick={() => run(() => moveCategory(category.id, -1))} className="border border-line p-1.5 disabled:opacity-30">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" aria-label="Move down" disabled={last || pending} onClick={() => run(() => moveCategory(category.id, 1))} className="border border-line p-1.5 disabled:opacity-30">
            <ArrowDown className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${category.name}`}
            disabled={pending}
            onClick={() => {
              if (category.products > 0) return setError(`Move or delete its ${category.products} product${category.products === 1 ? "" : "s"} first`);
              if (confirm(`Delete the ${category.name} category?`)) run(() => deleteCategory(category.id));
            }}
            className="border border-line p-1.5 text-red-700 disabled:opacity-30"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      {error && <p className="mt-2 text-[14px] text-red-700">{error}</p>}
    </li>
  );
}

export function AddCategory() {
  // Controlled so a rejected name stays in the box (React clears uncontrolled fields after a form action).
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState(async (prev: Awaited<ReturnType<typeof createCategory>> | null, data: FormData) => {
    const result = await createCategory(prev, data);
    if (result.ok) setName("");
    return result;
  }, null);
  return (
    <form action={action} className="mt-6 border border-line bg-white p-4">
      <h2 className="font-display text-[20px] uppercase">Add a category</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={40}
          placeholder="e.g. Cider"
          aria-label="New category name"
          className={`${inputClass} mt-0 max-w-[300px]`}
        />
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Adding..." : "Add"}
        </button>
      </div>
      {state && (
        <div className="mt-3">
          <Notice result={state} />
        </div>
      )}
    </form>
  );
}
