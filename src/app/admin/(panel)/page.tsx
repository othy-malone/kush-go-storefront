import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { money, telHref } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { PageTitle } from "../ui";
import { StatusSelect } from "./StatusSelect";

export const metadata = { title: "Orders" };

const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "New",
  CONFIRMED: "Confirmed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const OPEN: OrderStatus[] = ["NEW", "CONFIRMED", "OUT_FOR_DELIVERY"];
const TIME_ZONE = process.env.TIME_ZONE ?? "Africa/Juba";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const { show = "open" } = await searchParams;
  const where = show === "all" ? {} : show in STATUS_LABEL ? { status: show as OrderStatus } : { status: { in: OPEN } };

  const todayFrom = startOfToday(TIME_ZONE);
  const [orders, openCount, today] = await Promise.all([
    db.order.findMany({ where, include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.order.count({ where: { status: { in: OPEN } } }),
    db.order.aggregate({ where: { createdAt: { gte: todayFrom }, status: { not: "CANCELLED" } }, _count: true, _sum: { total: true } }),
  ]);
  const currency = orders[0]?.currency ?? "SSP";

  const tabs = [
    { key: "open", label: `Open (${openCount})` },
    ...Object.entries(STATUS_LABEL).map(([key, label]) => ({ key, label })),
    { key: "all", label: "All" },
  ];

  return (
    <>
      <PageTitle>Orders</PageTitle>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Open orders" value={String(openCount)} />
        <Stat label="Orders today" value={String(today._count)} />
        <Stat label="Value today" value={money(today._sum.total ?? 0, currency)} />
      </div>

      <nav className="mt-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "open" ? "/admin" : `/admin?show=${tab.key}`}
            className={`border px-3 py-1.5 text-[14px] uppercase tracking-[0.06em] ${show === tab.key ? "border-flame bg-white text-flame" : "border-line bg-white/50 hover:border-ink"}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-6 border border-dashed border-line bg-white/60 px-6 py-12 text-center text-muted">No orders here yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[22px] uppercase leading-none">KG-{order.number}</p>
                  <p className="mt-1 text-[14px] text-muted">
                    {order.createdAt.toLocaleString("en-GB", { timeZone: TIME_ZONE, dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <StatusSelect orderId={order.id} status={order.status} labels={STATUS_LABEL} />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="text-[16px]">
                  <p className="font-semibold">{order.customerName}</p>
                  <p className="flex flex-wrap items-center gap-3">
                    <a href={telHref(order.phone)} className="flex items-center gap-1 text-flame hover:underline">
                      <Phone className="size-4" /> {order.phone}
                    </a>
                    <a
                      href={whatsappLink(order.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[#178a42] hover:underline"
                    >
                      <MessageCircle className="size-4" /> WhatsApp
                    </a>
                  </p>
                  <p className="mt-1">
                    <span className="text-muted">Area:</span> {order.area}
                  </p>
                  {order.address && (
                    <p>
                      <span className="text-muted">Directions:</span> {order.address}
                    </p>
                  )}
                  {order.notes && (
                    <p>
                      <span className="text-muted">Notes:</span> {order.notes}
                    </p>
                  )}
                </div>
                <div>
                  <ul className="text-[15px]">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-3 border-b border-line py-1">
                        <span>
                          {item.quantity} × {item.productName} <span className="text-muted">({item.variantLabel})</span>
                        </span>
                        <span className="whitespace-nowrap">{money(item.lineTotal, order.currency)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 flex justify-between font-bold">
                    <span>Total{order.deliveryFee > 0 ? " incl. delivery" : ""}</span>
                    <span>{money(order.total, order.currency)}</span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Midnight today in the shop's time zone, whatever zone the server runs in. */
function startOfToday(timeZone: string): Date {
  const now = new Date();
  const wallClock = new Date(now.toLocaleString("en-US", { timeZone }));
  const offset = now.getTime() - wallClock.getTime();
  wallClock.setHours(0, 0, 0, 0);
  return new Date(wallClock.getTime() + offset);
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-white px-5 py-4">
      <p className="text-[13px] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1 text-[26px] font-bold">{value}</p>
    </div>
  );
}
