"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { money } from "@/lib/format";
import type { CatalogProduct } from "@/lib/types";
import { BottleImage } from "./BottleImage";
import { useCart } from "./CartProvider";

export function ProductCard({ product, currency }: { product: CatalogProduct; currency: string }) {
  const { add, lines, setQuantity } = useCart();
  const firstInStock = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const [selectedId, setSelectedId] = useState(firstInStock.id);
  const selected = product.variants.find((v) => v.id === selectedId) ?? firstInStock;
  const soldOut = !product.variants.some((v) => v.inStock);
  // How many of the chosen size are already in the cart: the Add pill becomes a - / count / + stepper.
  const inCart = lines.find((l) => l.variantId === selected.id)?.quantity ?? 0;
  const pill = "flex h-[44px] items-center rounded-full bg-flame text-[17px] font-bold text-white shadow-[0_8px_18px_-8px_rgb(123_21_48/0.7)]";

  return (
    <article className="glass-card flex flex-col px-4 pb-4 pt-4 transition-transform duration-200 hover:-translate-y-0.5 sm:px-5 sm:pb-5 sm:pt-5">
      <div className="relative">
        <BottleImage src={product.image} alt={product.name} category={product.categorySlug} credit={product.imageCredit} />
        <div className="absolute right-0 top-1">
          {soldOut || !selected.inStock ? (
            <span className={`${pill} bg-[#b9aeb0] px-4 shadow-none`}>Sold out</span>
          ) : inCart > 0 ? (
            <div className={`${pill} gap-1 px-1`} aria-label={`${inCart} × ${selected.label} in cart`}>
              <button
                type="button"
                onClick={() => setQuantity(selected.id, inCart - 1)}
                aria-label={inCart === 1 ? `Remove ${product.name} from cart` : "One less"}
                className="grid size-[36px] place-items-center rounded-full hover:bg-white/15"
              >
                {inCart === 1 ? <Trash2 className="size-[18px]" strokeWidth={2.2} /> : <Minus className="size-[20px]" strokeWidth={2.6} />}
              </button>
              <span aria-live="polite" className="min-w-[22px] text-center tabular-nums">
                {inCart}
              </span>
              <button
                type="button"
                onClick={() => add(selected.id)}
                aria-label="One more"
                className="grid size-[36px] place-items-center rounded-full hover:bg-white/15"
              >
                <Plus className="size-[20px]" strokeWidth={2.6} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => add(selected.id)}
              aria-label={`Add ${selected.label} ${product.name} to cart`}
              className={`${pill} gap-1.5 pl-4 pr-5 transition-colors hover:bg-flame-dark`}
            >
              <Plus className="size-[20px]" strokeWidth={2.8} />
              Add
            </button>
          )}
        </div>
      </div>
      <h3 className="mt-4 text-center text-[26px] font-bold leading-tight">{product.name}</h3>
      {product.description && <p className="mt-1 text-center text-[14px] text-muted">{product.description}</p>}

      <fieldset className="mt-3 space-y-1">
        <legend className="sr-only">Choose a size</legend>
        {product.variants.map((variant) => {
          const checked = variant.id === selected.id;
          return (
            <label
              key={variant.id}
              className={`flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-[9px] text-[16px] font-semibold ${checked ? "bg-white/75 shadow-[0_2px_8px_-4px_rgb(30_50_70/0.25)]" : "hover:bg-white/40"} ${
                variant.inStock ? "" : "cursor-not-allowed opacity-50"
              }`}
            >
              <input
                type="radio"
                name={`size-${product.id}`}
                value={variant.id}
                checked={checked}
                disabled={!variant.inStock}
                onChange={() => setSelectedId(variant.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`grid size-[24px] shrink-0 place-items-center rounded-full border-2 ${checked ? "border-flame" : "border-[#5a4a4d]"} peer-focus-visible:ring-2 peer-focus-visible:ring-flame peer-focus-visible:ring-offset-2`}
              >
                {checked && <span className="size-[12px] rounded-full bg-flame" />}
              </span>
              <span>{variant.label}</span>
              <span className="ml-auto whitespace-nowrap font-bold">{variant.inStock ? money(variant.price, currency) : "Sold out"}</span>
            </label>
          );
        })}
      </fieldset>

      {product.abv && (
        <span className="mx-auto mt-3 rounded-full bg-amber px-3 py-[3px] text-[14px] font-semibold text-night">{product.abv}</span>
      )}
    </article>
  );
}
