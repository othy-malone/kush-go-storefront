"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BottleImage } from "@/components/shop/BottleImage";
import { Totals } from "@/components/shop/CartDrawer";
import { useCart } from "@/components/shop/CartProvider";
import { money } from "@/lib/format";
import { submitOrder } from "./actions";

const field = "mt-1.5 w-full glass-input px-4 py-3 text-[17px] outline-none focus:border-flame";

type SavedDetails = { customerName: string; phone: string; area: string; address: string };

export function CheckoutForm({ city, minimumAge, saved }: { city: string; minimumAge: number; saved: SavedDetails | null }) {
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (!cart.ready) return <div className="glass-panel mt-12 h-64" />;

  if (cart.lines.length === 0) {
    return (
      <div className="mt-12 glass-panel px-6 py-16 text-center">
        <p className="text-[18px] text-muted">Your cart is empty.</p>
        <Link href="/" className="mt-6 inline-flex h-[50px] items-center rounded-full flame-button px-6 font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark">
          Browse drinks
        </Link>
      </div>
    );
  }

  return (
    <form
      className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_440px]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");
        startTransition(async () => {
          const result = await submitOrder({
            customerName: form.get("customerName"),
            phone: form.get("phone"),
            area: form.get("area"),
            address: form.get("address"),
            notes: form.get("notes"),
            ageConfirmed: form.get("ageConfirmed") === "on",
            lines: cart.raw,
          });
          if (!result.ok) {
            setError(result.error);
            router.refresh(); // pick up whatever price or stock change caused the error
            return;
          }
          cart.clear();
          router.push(`/order/${result.orderId}`);
        });
      }}
    >
      <section className="glass-panel px-6 py-6">
        <h2 className="font-display text-[24px] uppercase">Delivery details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="font-medium">Your name</span>
            <input name="customerName" defaultValue={saved?.customerName} required minLength={2} maxLength={80} autoComplete="name" className={field} />
          </label>
          <label className="block">
            <span className="font-medium">Phone / WhatsApp</span>
            <input name="phone" defaultValue={saved?.phone} required type="tel" maxLength={25} autoComplete="tel" placeholder="+211 ..." className={field} />
          </label>
          <label className="block sm:col-span-2">
            <span className="font-medium">Area / neighbourhood in {city}</span>
            <input name="area" defaultValue={saved?.area} required minLength={2} maxLength={120} placeholder="e.g. Hai Cinema, Tongping, Munuki" className={field} />
          </label>
          <label className="block sm:col-span-2">
            <span className="font-medium">
              Directions <span className="font-normal text-muted">(optional)</span>
            </span>
            <input name="address" defaultValue={saved?.address} maxLength={300} placeholder="Building, landmark, gate colour..." className={field} />
          </label>
          <label className="block sm:col-span-2">
            <span className="font-medium">
              Notes <span className="font-normal text-muted">(optional)</span>
            </span>
            <textarea name="notes" maxLength={500} rows={3} placeholder="Ice, cups, preferred time..." className={field} />
          </label>
        </div>
        <label className="mt-6 flex items-start gap-3">
          <input name="ageConfirmed" type="checkbox" required className="mt-1 size-5 accent-flame" />
          <span>I am {minimumAge} or older and will show ID on delivery if asked.</span>
        </label>
      </section>

      <aside className="glass-panel px-6 py-6 lg:sticky lg:top-44">
        <h2 className="font-display text-[24px] uppercase">Your order</h2>
        <ul className="mt-4 divide-y divide-line">
          {cart.lines.map((line) => (
            <li key={line.variantId} className="flex items-center gap-3 py-3">
              <div className="w-[52px] shrink-0">
                <BottleImage src={line.product.image} alt="" category={line.product.categorySlug} />
              </div>
              <div className="min-w-0 flex-1 text-[16px]">
                <p className="font-semibold leading-tight">
                  {line.quantity} × {line.product.name}
                </p>
                <p className="text-muted">{line.variant.label}</p>
              </div>
              <span className="whitespace-nowrap font-semibold">{money(line.lineTotal, cart.currency)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-white/80 pt-4">
          <Totals />
        </div>
        {error && (
          <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-red-800">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="mt-5 flex h-[54px] w-full items-center justify-center rounded-full flame-button text-[17px] font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark disabled:opacity-70"
        >
          {pending ? "Placing order..." : "Place order"}
        </button>
        <button type="button" onClick={() => cart.setOpen(true)} className="mt-3 w-full py-2 text-muted underline-offset-4 hover:text-flame hover:underline">
          Edit cart
        </button>
      </aside>
    </form>
  );
}
