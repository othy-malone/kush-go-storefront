import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { orderMessage, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Order ids are long random strings, so only the person who ordered has the link.
  const [order, settings] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: true } }), getSettings()]);
  if (!order) notFound();
  const link = whatsappLink(settings.whatsapp, orderMessage(order));

  return (
    <main className="mx-auto max-w-[720px] px-4">
      <div className="mt-14 glass-panel px-6 py-10 text-center sm:px-10">
        <p className="text-[14px] uppercase tracking-[0.1em] text-muted">Order received</p>
        <h1 className="mt-2 font-display text-[40px] uppercase leading-none">Order KG-{order.number}</h1>
        <p className="mt-4 text-[18px] text-muted">One last step: send your order to us on WhatsApp so we can confirm it and set off.</p>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto mt-7 flex h-[54px] max-w-[380px] items-center justify-center rounded-full flame-button text-[17px] font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark"
        >
          Send on WhatsApp
        </a>
        <ul className="mt-9 divide-y divide-white/80 border-y border-white/80 text-left">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3 text-[17px]">
              <span>
                {item.quantity} × {item.productName} <span className="text-muted">({item.variantLabel})</span>
              </span>
              <span className="whitespace-nowrap font-semibold">{money(item.lineTotal, order.currency)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 text-left text-[17px]">
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{order.deliveryFee > 0 ? money(order.deliveryFee, order.currency) : "Confirmed on WhatsApp"}</dd>
          </div>
          <div className="flex justify-between text-[20px] font-bold">
            <dt>Total</dt>
            <dd>{money(order.total, order.currency)}</dd>
          </div>
        </dl>
        <p className="mt-6 text-left text-[16px] text-muted">
          Delivering to {order.area}
          {order.address ? `, ${order.address}` : ""}. Questions? Call {settings.phone}.
        </p>
        <Link href="/" className="mt-8 inline-block text-muted underline-offset-4 hover:text-flame hover:underline">
          Back to the drinks
        </Link>
      </div>
    </main>
  );
}
