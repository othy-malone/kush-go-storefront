import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | KUSH GO Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh bg-sand">
      <header className="sticky top-0 z-30 border-b border-line bg-cream">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-display text-[26px] uppercase leading-none">
            Kush<span className="text-flame"> Go</span> <span className="text-[15px] text-muted">admin</span>
          </Link>
          <div className="ml-auto flex items-center gap-4 text-[15px]">
            <Link href="/" target="_blank" className="flex items-center gap-1.5 text-muted hover:text-flame">
              View shop <ExternalLink className="size-4" />
            </Link>
            <form action={logout}>
              <button type="submit" className="flex items-center gap-1.5 text-muted hover:text-flame" title={`Signed in as ${admin.username}`}>
                Sign out <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto max-w-[1280px] px-4 py-8">{children}</main>
    </div>
  );
}
