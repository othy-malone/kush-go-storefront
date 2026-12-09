import "server-only";
import { db } from "./db";
import { getCatalog } from "./catalog";
import { priceCart, totals } from "./pricing";
import { getSettings } from "./settings";
import { checkoutSchema, firstError } from "./validation";

export type PlaceOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

/**
 * Prices always come from the database at the moment of ordering, never from the browser.
 * `customerId` comes from the session cookie on the server, never from the form.
 */
export async function placeOrder(input: unknown, customerId: string | null = null): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const data = parsed.data;

  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  const priced = priceCart(data.lines, catalog);
  if (priced.length !== data.lines.length) {
    return { ok: false, error: "Some drinks in your cart are sold out or no longer listed. Please check your cart." };
  }
  const sums = totals(priced, settings.deliveryFee);
  const order = await db.order.create({
    data: {
      customerName: data.customerName,
      phone: data.phone,
      area: data.area,
      address: data.address,
      notes: data.notes,
      currency: settings.currency,
      customerId,
      ...sums,
      items: {
        create: priced.map((line) => ({
          productName: line.product.name,
          variantLabel: line.variant.label,
          unitPrice: line.variant.price,
          quantity: line.quantity,
          lineTotal: line.lineTotal,
        })),
      },
    },
  });
  // Remember where they want it delivered, for next time's checkout.
  if (customerId) await db.customer.update({ where: { id: customerId }, data: { area: data.area, address: data.address } });
  return { ok: true, orderId: order.id };
}
