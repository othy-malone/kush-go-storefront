import type { Metadata } from "next";
import Link from "next/link";
import { currentCustomer } from "@/lib/customer-auth";
import { displayPhone } from "@/lib/customer-identity";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [settings, customer] = await Promise.all([getSettings(), currentCustomer()]);
  const saved = customer && {
    customerName: customer.name,
    phone: customer.phone ? displayPhone(customer.phone) : "",
    area: customer.area,
    address: customer.address,
  };
  return (
    <main className="mx-auto max-w-[1880px] px-4">
      <h1 className="mt-14 font-display text-[44px] uppercase leading-none sm:mt-16 sm:text-[52px]">Checkout</h1>
      <p className="mt-6 text-[19px] text-muted sm:text-[21px]">
        We confirm every order on WhatsApp before delivery. Pay cash on delivery, in {settings.currency} or USD at the day&apos;s rate.
      </p>
      {customer ? (
        <p className="mt-4 text-[17px]">
          Ordering as <span className="font-semibold">{customer.name}</span>. This order will appear in{" "}
          <Link href="/account" className="font-semibold text-flame hover:underline">
            My account
          </Link>
          .
        </p>
      ) : (
        <p className="mt-4 glass-panel px-4 py-3 text-[17px]">
          Ordered before?{" "}
          <Link href="/account/login?next=/checkout" className="font-semibold text-flame hover:underline">
            Log in
          </Link>{" "}
          to fill in your details. New here?{" "}
          <Link href="/account/signup?next=/checkout" className="font-semibold text-flame hover:underline">
            Create an account
          </Link>
          , or just order as a guest below.
        </p>
      )}
      <CheckoutForm city={settings.city} minimumAge={settings.minimumAge} saved={saved || null} />
    </main>
  );
}
