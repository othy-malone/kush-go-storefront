"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Orders" },
  { href: "/admin/products", label: "Products & prices" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/account", label: "Password" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="no-scrollbar mx-auto flex max-w-[1280px] gap-6 overflow-x-auto px-4 text-[15px] font-medium uppercase tracking-[0.06em]">
      {links.map((link) => {
        const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 border-b-2 py-3 ${active ? "border-flame text-flame" : "border-transparent hover:text-flame"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
