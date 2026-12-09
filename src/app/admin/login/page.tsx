import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-sand px-4">
      <div className="w-full max-w-[400px] border border-line bg-white px-7 py-9">
        <p className="font-display text-[34px] uppercase leading-none">
          Kush<span className="text-flame"> Go</span>
        </p>
        <h1 className="mt-2 text-[15px] uppercase tracking-[0.1em] text-muted">Admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
