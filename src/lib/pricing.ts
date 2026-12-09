import type { CartLine, CatalogProduct, CatalogVariant } from "./types";

export interface PricedLine {
  variantId: string;
  quantity: number;
  product: CatalogProduct;
  variant: CatalogVariant;
  lineTotal: number;
}

export function variantIndex(products: CatalogProduct[]): Map<string, { product: CatalogProduct; variant: CatalogVariant }> {
  const index = new Map<string, { product: CatalogProduct; variant: CatalogVariant }>();
  for (const product of products) for (const variant of product.variants) index.set(variant.id, { product, variant });
  return index;
}

/** Joins cart lines with the catalogue. Lines for removed or sold-out sizes are left out. */
export function priceCart(lines: CartLine[], products: CatalogProduct[]): PricedLine[] {
  const index = variantIndex(products);
  return lines.flatMap((line) => {
    const hit = index.get(line.variantId);
    if (!hit || !hit.variant.inStock) return [];
    return [{ ...line, ...hit, lineTotal: hit.variant.price * line.quantity }];
  });
}

/** The one place order totals are worked out, used by the cart, checkout and the server. */
export function totals(lines: { lineTotal: number }[], deliveryFee: number) {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const fee = lines.length > 0 ? deliveryFee : 0;
  return { subtotal, deliveryFee: fee, total: subtotal + fee };
}
