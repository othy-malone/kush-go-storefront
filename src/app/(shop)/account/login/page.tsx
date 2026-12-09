import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomer, safeNext } from "@/lib/customer-auth";
import { LoginForm } from "../AccountForms";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await currentCustomer()) redirect(next);
  return (
    <main className="mx-auto max-w-[480px] px-4">
      <div className="mt-14 glass-panel px-6 py-9 sm:px-9">
        <h1 className="font-display text-[40px] uppercase leading-none">Log in</h1>
        <p className="mt-3 text-[17px] text-muted">Welcome back. Log in to check out faster and see your past orders.</p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
