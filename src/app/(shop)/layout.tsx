import { cookies } from "next/headers";
import { Suspense } from "react";
import { AgeGate } from "@/components/shop/AgeGate";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { CartProvider } from "@/components/shop/CartProvider";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { AGE_COOKIE } from "@/lib/age";
import { currentCustomer } from "@/lib/customer-auth";
import { getCatalog, getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, catalog, jar, customer] = await Promise.all([getSettings(), getCategories(), getCatalog(), cookies(), currentCustomer()]);
  return (
    <CartProvider catalog={catalog} currency={settings.currency} deliveryFee={settings.deliveryFee}>
      <div aria-hidden className="kg-backdrop" />
      <AgeGate verified={jar.get(AGE_COOKIE)?.value === "1"} minimumAge={settings.minimumAge} storeName={settings.storeName}>
        <Suspense>
          <Header phone={settings.phone} categories={categories} customerName={customer?.name ?? null} />
        </Suspense>
        {children}
        <Footer settings={settings} />
        <CartDrawer />
      </AgeGate>
    </CartProvider>
  );
}
