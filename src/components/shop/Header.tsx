"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Phone, Search, ShoppingCart, UserRound } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { telHref } from "@/lib/format";
import type { CatalogCategory } from "@/lib/types";
import { useCart } from "./CartProvider";
import { Logo } from "./Logo";

const noSubscribe = () => () => {};

export function Header({ phone, categories, customerName }: { phone: string; categories: CatalogCategory[]; customerName: string | null }) {
  const { count: cartCount, setOpen } = useCart();
  // The header sits inside a Suspense boundary, so it can hydrate after the saved cart has loaded.
  // Show 0 until hydration is done so the first client render matches the server HTML.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const count = hydrated ? cartCount : 0;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const categoryBar = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);

  // The header is sticky, so page scrolls (e.g. after picking a category) must stop below it, not under it.
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const update = () => document.documentElement.style.setProperty("--header-height", `${el.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // On phones the bar scrolls sideways; keep the selected category in view.
  useEffect(() => {
    const bar = categoryBar.current;
    const active = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!bar || !active) return;
    bar.scrollTo({ left: active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
  }, [pathname, searchParams]);

  return (
    <header ref={header} className="sticky top-0 z-30 px-3 pb-3 pt-3 backdrop-blur-xl [mask-image:linear-gradient(to_bottom,black_calc(100%-14px),transparent)] sm:px-6 sm:pb-4 sm:pt-4">
      <div className="mx-auto max-w-[1880px] glass-panel px-4 py-3 text-ink sm:px-6 sm:py-[14px]">
        <div className="flex items-center gap-4 sm:gap-6">
          <Logo className="shrink-0 text-[28px] sm:text-[36px]" />
          <div className="hidden flex-1 md:flex">
            <SearchBox />
          </div>
          <nav className="ml-auto flex items-center gap-4 text-[17px] font-medium md:ml-2 lg:gap-7 lg:text-[19px]">
            <Link href="/" className="hidden hover:text-flame sm:inline">
              Menu
            </Link>
            <Link href="/contact" className="hidden hover:text-flame sm:inline">
              Contact
            </Link>
            <Link
              href={customerName ? "/account" : `/account/login?next=${encodeURIComponent(pathname)}`}
              className={`flex items-center gap-1.5 hover:text-flame ${pathname.startsWith("/account") ? "text-flame" : ""}`}
              aria-label={customerName ? "My account" : "Log in or sign up"}
            >
              <UserRound className="size-[25px]" strokeWidth={1.8} />
              <span className="hidden sm:inline">{customerName ? "Account" : "Log in"}</span>
            </Link>
            <button type="button" onClick={() => setOpen(true)} className="relative flex items-center gap-1.5 hover:text-flame" aria-label={`Cart, ${count} items`}>
              <ShoppingCart className="size-[26px]" strokeWidth={1.8} />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="absolute -top-2 left-4 grid min-w-5 place-items-center rounded-full bg-flame px-1 text-[11px] font-bold leading-5 text-white">
                  {count}
                </span>
              )}
            </button>
            <a
              href={telHref(phone)}
              className="flex items-center gap-2 rounded-full bg-flame px-3 py-2 font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] hover:bg-[#942141] lg:px-4"
              aria-label={`Call ${phone}`}
            >
              <Phone className="size-[20px]" strokeWidth={2} />
              <span className="hidden lg:inline">{phone}</span>
            </a>
          </nav>
        </div>
        <div className="mt-3 md:hidden">
          <SearchBox />
        </div>
      </div>
      <div className="glass-panel mx-auto mt-3 max-w-[1880px] p-2 sm:mt-4">
        <nav ref={categoryBar} aria-label="Categories" className="no-scrollbar relative flex gap-1 overflow-x-auto text-[15px] font-medium uppercase tracking-[0.08em] text-[#2a2023] sm:gap-2 sm:text-[16px]">
          {[{ slug: "", name: "All" }, ...categories].map((c) => {
            // "All" is the home page without a search; a search result highlights nothing.
            const active = c.slug ? pathname === `/${c.slug}` : pathname === "/" && !searchParams.get("q");
            return (
              <Link
                key={c.slug || "all"}
                href={`/${c.slug}`}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-[14px] px-4 py-[10px] transition-colors sm:px-6 sm:py-3 ${active ? "flame-button text-white" : "hover:bg-white/60 hover:text-flame"}`}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");

  return (
    <form
      role="search"
      className="relative w-full md:max-w-[720px]"
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
      }}
    >
      <Search className="pointer-events-none absolute left-[20px] top-1/2 size-[21px] -translate-y-1/2 text-muted" strokeWidth={1.8} />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search drinks..."
        aria-label="Search drinks"
        className="h-[46px] w-full glass-input rounded-full pl-[56px] pr-5 text-[18px] text-ink outline-none placeholder:text-muted focus:border-flame sm:h-[58px] sm:text-[20px]"
      />
    </form>
  );
}
