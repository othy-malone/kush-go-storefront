import type { Metadata } from "next";
import { telHref } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const s = await getSettings();
  const rows = [
    { label: "WhatsApp", value: s.phone, href: whatsappLink(s.whatsapp), external: true },
    { label: "Call", value: s.phone, href: telHref(s.phone) },
    ...(s.email ? [{ label: "Email", value: s.email, href: `mailto:${s.email}` }] : []),
    { label: "Delivery area", value: s.city },
  ];
  return (
    <main className="mx-auto max-w-[1880px] px-4">
      <h1 className="mt-14 font-display text-[44px] uppercase leading-none sm:mt-16 sm:text-[52px]">Contact</h1>
      <p className="mt-6 max-w-[640px] text-[19px] text-muted sm:text-[21px]">
        Order on WhatsApp or call us. Tell us what you&apos;re looking for and where you are, and we&apos;ll bring it over.
      </p>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <ul className="divide-y divide-line glass-panel">
          {rows.map(({ label, value, href, external }) => (
            <li key={label} className="px-6 py-5">
              <div className="min-w-0">
                <p className="text-[14px] uppercase tracking-[0.1em] text-muted">{label}</p>
                {href ? (
                  <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="break-all text-[19px] font-medium hover:text-flame">
                    {value}
                  </a>
                ) : (
                  <p className="text-[19px] font-medium">{value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="glass-panel px-6 py-5">
          <p className="text-[14px] uppercase tracking-[0.1em] text-muted">
            Delivery hours
          </p>
          <ul className="mt-4 divide-y divide-line">
            {s.hours.map((h) => (
              <li key={h.days} className="flex justify-between py-3 text-[19px]">
                <span>{h.days}</span>
                <span className="font-medium">{h.time}</span>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink(s.whatsapp, "Hi KUSH GO, I'd like to order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex h-[54px] items-center justify-center rounded-full flame-button text-[17px] font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark"
          >
            Order on WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}
