import { money } from "./format";

export interface OrderMessageInput {
  number: number;
  customerName: string;
  phone: string;
  area: string;
  address: string;
  notes: string;
  currency: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: { productName: string; variantLabel: string; quantity: number; lineTotal: number }[];
}

export function orderMessage(order: OrderMessageInput): string {
  const c = order.currency;
  const lines = [
    `New order KG-${order.number}`,
    "",
    ...order.items.map((i) => `${i.quantity} x ${i.productName} (${i.variantLabel}) - ${money(i.lineTotal, c)}`),
    "",
    `Subtotal: ${money(order.subtotal, c)}`,
    order.deliveryFee > 0 ? `Delivery: ${money(order.deliveryFee, c)}` : "Delivery: to be confirmed",
    `Total: ${money(order.total, c)}`,
    "",
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Area: ${order.area}`,
  ];
  if (order.address) lines.push(`Directions: ${order.address}`);
  if (order.notes) lines.push(`Notes: ${order.notes}`);
  return lines.join("\n");
}

export function whatsappLink(number: string, text?: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
