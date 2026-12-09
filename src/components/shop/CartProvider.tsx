"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { priceCart, totals, type PricedLine } from "@/lib/pricing";
import type { CartLine, CatalogProduct } from "@/lib/types";

const STORAGE_KEY = "kushgo-cart";

interface CartValue {
  lines: PricedLine[];
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Returns false (and adds nothing) when the size is sold out or no longer listed. */
  add: (variantId: string, quantity?: number) => boolean;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  /** Raw lines for checkout; the server prices them again. */
  raw: CartLine[];
  ready: boolean;
}

const CartContext = createContext<CartValue | null>(null);

function readStored(): CartLine[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter(
      (l): l is CartLine => typeof l?.variantId === "string" && Number.isInteger(l?.quantity) && l.quantity > 0 && l.quantity < 100,
    );
  } catch {
    return [];
  }
}

export function CartProvider({
  catalog,
  currency,
  deliveryFee,
  children,
}: {
  catalog: CatalogProduct[];
  currency: string;
  deliveryFee: number;
  children: React.ReactNode;
}) {
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // localStorage only exists in the browser, so the saved cart is loaded after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRaw(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    } catch {
      // Private mode or storage full: the cart still works for this visit.
    }
  }, [raw, ready]);

  const add = useCallback(
    (variantId: string, quantity = 1) => {
      // Only sizes that are listed and in stock can go in the cart.
      const forSale = catalog.some((p) => p.variants.some((v) => v.id === variantId && v.inStock));
      if (!forSale) return false;
      setRaw((current) => {
        const found = current.find((l) => l.variantId === variantId);
        if (found) return current.map((l) => (l === found ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l));
        return [...current, { variantId, quantity }];
      });
      return true;
    },
    [catalog],
  );

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setRaw((current) =>
      quantity <= 0 ? current.filter((l) => l.variantId !== variantId) : current.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(99, quantity) } : l)),
    );
  }, []);

  const remove = useCallback((variantId: string) => setRaw((current) => current.filter((l) => l.variantId !== variantId)), []);
  const clear = useCallback(() => setRaw([]), []);

  const value = useMemo<CartValue>(() => {
    const lines = priceCart(raw, catalog);
    const sums = totals(lines, deliveryFee);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      ...sums,
      currency,
      open,
      setOpen,
      add,
      setQuantity,
      remove,
      clear,
      // Only lines that are still for sale go to checkout.
      raw: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
      ready,
    };
  }, [raw, catalog, deliveryFee, currency, open, add, setQuantity, remove, clear, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
