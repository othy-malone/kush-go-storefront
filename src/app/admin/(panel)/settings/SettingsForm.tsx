"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import type { StoreSettings } from "@/lib/types";
import { updateSettings, type ActionResult } from "../../actions";
import { Notice, inputClass, primaryButton, secondaryButton } from "../../ui";

export function SettingsForm({ initial }: { initial: StoreSettings }) {
  const [s, setS] = useState(initial);
  const [fee, setFee] = useState(String(initial.deliveryFee));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setResult(null);
    setS((v) => ({ ...v, [key]: value }));
  };
  const text = (key: keyof StoreSettings, label: string, hint?: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="font-medium">{label}</span>
      {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      <input value={String(s[key])} onChange={(e) => set(key, e.target.value as never)} className={inputClass} {...props} />
    </label>
  );

  return (
    <form
      className="mt-6 max-w-[860px] space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          setResult(await updateSettings({ ...s, deliveryFee: Number(fee.replace(/[,\s]/g, "")) }));
        });
      }}
    >
      <section className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
        <h2 className="font-display text-[20px] uppercase sm:col-span-2">Contact & ordering</h2>
        {text("phone", "Phone number", "Shown in the header and footer", { required: true })}
        {text("whatsapp", "WhatsApp number for orders", "Digits with country code, no +", { required: true, inputMode: "numeric" })}
        {text("email", "Email", undefined, { type: "email" })}
        {text("city", "City / delivery area")}
      </section>

      <section className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
        <h2 className="font-display text-[20px] uppercase sm:col-span-2">Prices & delivery</h2>
        {text("currency", "Currency", "Shown before every price", { required: true, maxLength: 6 })}
        <label className="block">
          <span className="font-medium">Delivery fee</span>
          <span className="block text-[13px] text-muted">0 = agreed on WhatsApp, not added to the total</span>
          <input value={fee} onChange={(e) => setFee(e.target.value)} inputMode="numeric" pattern="[0-9][0-9,\s]*" required className={inputClass} />
        </label>
        <div className="sm:col-span-2">{text("priceNote", "Note under every menu title")}</div>
        <label className="block">
          <span className="font-medium">Minimum age</span>
          <input type="number" min={16} max={25} value={s.minimumAge} onChange={(e) => set("minimumAge", Number(e.target.value))} className={inputClass} />
        </label>
      </section>

      <section className="border border-line bg-white p-5">
        <h2 className="font-display text-[20px] uppercase">Delivery hours</h2>
        <ul className="mt-3 space-y-2">
          {s.hours.map((h, index) => (
            <li key={index} className="flex flex-wrap items-center gap-2">
              <input
                value={h.days}
                aria-label="Days"
                placeholder="Mon – Thu"
                onChange={(e) => set("hours", s.hours.map((x, i) => (i === index ? { ...x, days: e.target.value } : x)))}
                className={`${inputClass} mt-0 max-w-[200px]`}
              />
              <input
                value={h.time}
                aria-label="Hours"
                placeholder="10:00 – 23:00"
                onChange={(e) => set("hours", s.hours.map((x, i) => (i === index ? { ...x, time: e.target.value } : x)))}
                className={`${inputClass} mt-0 max-w-[200px]`}
              />
              <button type="button" aria-label="Remove line" onClick={() => set("hours", s.hours.filter((_, i) => i !== index))} className="border border-line p-2 text-red-700">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" disabled={s.hours.length >= 7} onClick={() => set("hours", [...s.hours, { days: "", time: "" }])} className={`${secondaryButton} mt-3`}>
          <Plus className="size-4" /> Add line
        </button>
      </section>

      <section className="grid gap-4 border border-line bg-white p-5">
        <h2 className="font-display text-[20px] uppercase">Shop text</h2>
        {text("storeName", "Shop name", undefined, { required: true })}
        <label className="block">
          <span className="font-medium">Footer description</span>
          <textarea value={s.tagline} onChange={(e) => set("tagline", e.target.value)} rows={3} maxLength={300} className={inputClass} />
        </label>
      </section>

      {result && <Notice result={result} />}
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}
