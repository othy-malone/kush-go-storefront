import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatus } from "@/generated/prisma/enums";
import { requireCustomer } from "@/lib/customer-auth";
import { displayPhone } from "@/lib/customer-identity";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { PasswordForm, ProfileForm } from "./AccountForms";
import { logOut } from "./actions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Waiting for confirmation",
  CONFIRMED: "Confirmed",
  OUT_FOR_DELIVERY: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const TIME_ZONE = process.env.TIME_ZONE ?? "Africa/Juba";

export default async function AccountPage() {
  const customer = await requireCustomer();
  const orders = await db.order.findMany({
    where: { customerId: customer.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main className="mx-auto max-w-[1100px] px-4">
      <div className="mt-14 flex flex-wrap items-end justify-between gap-4 sm:mt-16">
        <div>
          <p className="text-[14px] uppercase tracking-[0.1em] text-muted">My account</p>
          <h1 className="mt-1 font-display text-[44px] uppercase leading-none sm:text-[52px]">Hi, {customer.name.split(" ")[0]}</h1>
        </div>
        <form action={logOut}>
          <button type="submit" className="glass-panel px-5 py-2.5 font-semibold hover:border-ink">
            Log out
          </button>
        </form>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-[26px] uppercase">My orders</h2>
        {orders.length === 0 ? (
          <div className="mt-4 glass-panel px-6 py-12 text-center">
            <p className="text-[18px] text-muted">No orders yet.</p>
            <Link href="/" className="mt-5 inline-flex h-[50px] items-center rounded-full flame-button px-6 font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark">
              Browse drinks
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/order/${order.id}`} className="block glass-panel px-5 py-4 hover:border-flame">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-[22px] uppercase leading-none">KG-{order.number}</span>
                    <span className={`text-[15px] font-semibold ${order.status === "CANCELLED" ? "text-muted" : "text-flame"}`}>{STATUS_LABEL[order.status]}</span>
                  </div>
                  <p className="mt-1 text-[15px] text-muted">
                    {order.createdAt.toLocaleString("en-GB", { timeZone: TIME_ZONE, dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-between gap-3 text-[16px]">
                    <span className="min-w-0 flex-1">{order.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}</span>
                    <span className="whitespace-nowrap font-bold">{money(order.total, order.currency)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <section className="glass-panel px-6 py-6">
          <h2 className="font-display text-[24px] uppercase">My details</h2>
          <p className="mt-1 text-muted">Used to fill in checkout for you.</p>
          <ProfileForm
            name={customer.name}
            phone={customer.phone ? displayPhone(customer.phone) : ""}
            email={customer.email ?? ""}
            area={customer.area}
            address={customer.address}
          />
        </section>
        <section className="glass-panel px-6 py-6">
          <h2 className="font-display text-[24px] uppercase">Password</h2>
          <PasswordForm />
        </section>
      </div>
    </main>
  );
}
