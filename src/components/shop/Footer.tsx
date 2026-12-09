import Link from "next/link";
import { telHref } from "@/lib/format";
import type { StoreSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";

export function Footer({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="glass-panel mx-3 mb-4 mt-20 sm:mx-6 sm:mb-6">
      <div className="mx-auto grid max-w-[1880px] gap-10 px-4 py-16 md:grid-cols-3 md:gap-6">
        <div>
          <Link href="/" className="font-display text-[34px] uppercase leading-none">
            Kush<span className="text-flame">Go</span>
          </Link>
          <p className="mt-6 max-w-[460px] text-[19px] leading-relaxed text-muted">{settings.tagline}</p>
          <p className="mt-4 text-[15px] text-muted">
            Sold only to people aged {settings.minimumAge}+. Please drink responsibly.
          </p>
        </div>
        <div>
          <h2 className="text-[16px] font-semibold uppercase tracking-[0.1em]">Delivery hours</h2>
          <ul className="mt-6 space-y-1.5 text-[19px] text-muted">
            {settings.hours.map((h) => (
              <li key={h.days}>
                {h.days} · {h.time}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[16px] font-semibold uppercase tracking-[0.1em]">Order</h2>
          <ul className="mt-6 space-y-1.5 text-[19px] text-muted">
            <li>
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-flame">
                WhatsApp {settings.phone}
              </a>
            </li>
            <li>
              <a href={telHref(settings.phone)} className="hover:text-flame">
                Call {settings.phone}
              </a>
            </li>
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="break-all hover:text-flame">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/70">
        <div className="mx-auto flex max-w-[1880px] flex-wrap items-center justify-between gap-2 px-4 py-5 text-[14px] text-muted">
          <span>
            © {new Date().getFullYear()} {settings.storeName}, {settings.city}
          </span>
          <Link href="/admin" className="text-[12px] opacity-60 hover:opacity-100">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
