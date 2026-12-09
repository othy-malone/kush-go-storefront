import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomer, safeNext } from "@/lib/customer-auth";
import { SignupForm } from "../AccountForms";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await currentCustomer()) redirect(next);
  return (
    <main className="mx-auto max-w-[480px] px-4">
      <div className="mt-14 glass-panel px-6 py-9 sm:px-9">
        <h1 className="font-display text-[40px] uppercase leading-none">Create an account</h1>
        <p className="mt-3 text-[17px] text-muted">We remember your delivery details, so next time ordering takes seconds.</p>
        <SignupForm next={next} />
      </div>
    </main>
  );
}
