"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleProductActive, toggleVariantStock } from "../../actions";

function useToggle(initial: boolean, save: (next: boolean) => Promise<{ ok: boolean }>) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const change = (next: boolean) => {
    setValue(next);
    startTransition(async () => {
      const result = await save(next);
      if (!result.ok) setValue(!next);
      router.refresh();
    });
  };
  return [value, change, pending] as const;
}

export function StockToggle({ variantId, inStock }: { variantId: string; inStock: boolean }) {
  const [value, change, pending] = useToggle(inStock, (next) => toggleVariantStock(variantId, next));
  return (
    <label className="flex cursor-pointer items-center gap-1 text-[13px] text-muted">
      <input type="checkbox" checked={value} disabled={pending} onChange={(e) => change(e.target.checked)} className="size-4 accent-flame" />
      In stock
    </label>
  );
}

export function ActiveToggle({ productId, active }: { productId: string; active: boolean }) {
  const [value, change, pending] = useToggle(active, (next) => toggleProductActive(productId, next));
  return (
    <label className="flex cursor-pointer items-center gap-1.5 text-[14px]">
      <input type="checkbox" checked={value} disabled={pending} onChange={(e) => change(e.target.checked)} className="size-4 accent-flame" />
      Show in shop
    </label>
  );
}
