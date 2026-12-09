"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { money } from "@/lib/format";
import { BottleImage } from "./BottleImage";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const cart = useCart();
  const { open, setOpen } = cart;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Close cart" className="absolute inset-0 bg-night/35 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside role="dialog" aria-modal="true" aria-label="Your cart" className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-white/70 bg-[#f6f2ee]/85 shadow-[-20px_0_50px_-20px_rgb(30_50_70/0.35)] backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-white/80 px-5 py-4">
          <h2 className="font-display text-[28px] uppercase">Your cart</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="p-1 hover:text-flame">
            <X className="size-7" />
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-[18px] text-muted">Your cart is empty.</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="glass-panel px-5 py-3 uppercase tracking-[0.08em] hover:border-flame hover:text-flame"
            >
              Browse drinks
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-white/80 overflow-y-auto px-5">
              {cart.lines.map((line) => (
                <li key={line.variantId} className="flex gap-4 py-4">
                  <div className="w-[76px] shrink-0">
                    <BottleImage src={line.product.image} alt="" category={line.product.categorySlug} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[17px] uppercase leading-tight">{line.product.name}</p>
                    <p className="text-[15px] text-muted">
                      {line.variant.label} · {money(line.variant.price, cart.currency)}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center glass-panel">
                        <button type="button" aria-label="One less" className="p-2 hover:text-flame" onClick={() => cart.setQuantity(line.variantId, line.quantity - 1)}>
                          <Minus className="size-4" />
                        </button>
                        <span className="w-8 text-center font-semibold" aria-live="polite">
                          {line.quantity}
                        </span>
                        <button type="button" aria-label="One more" className="p-2 hover:text-flame" onClick={() => cart.setQuantity(line.variantId, line.quantity + 1)}>
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <button type="button" aria-label={`Remove ${line.product.name}`} className="p-2 text-muted hover:text-flame" onClick={() => cart.remove(line.variantId)}>
                        <Trash2 className="size-[18px]" />
                      </button>
                      <span className="ml-auto whitespace-nowrap font-semibold">{money(line.lineTotal, cart.currency)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-white/80 px-5 py-5">
              <Totals />
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-5 flex h-[54px] items-center justify-center rounded-full flame-button text-[17px] font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function Totals() {
  const cart = useCart();
  return (
    <dl className="space-y-1 text-[17px]">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Subtotal</dt>
        <dd>{money(cart.subtotal, cart.currency)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Delivery</dt>
        <dd className="text-right">{cart.deliveryFee > 0 ? money(cart.deliveryFee, cart.currency) : "Confirmed on WhatsApp"}</dd>
      </div>
      <div className="flex justify-between gap-4 pt-1 text-[20px] font-bold">
        <dt>Total</dt>
        <dd>{money(cart.total, cart.currency)}</dd>
      </div>
    </dl>
  );
}
