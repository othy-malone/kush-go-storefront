import "server-only";
import { db } from "./db";
import type { StoreSettings } from "./types";

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "KUSH GO",
  tagline: "Juba's alcohol delivery service. Beer, spirits, wine and soft drinks delivered to your door.",
  priceNote: "Prices in SSP; USD accepted at the day's rate. Stock changes daily.",
  currency: "SSP",
  phone: "+254 700 000 000",
  whatsapp: "254700000000",
  email: "orders@example.com",
  city: "Juba",
  hours: [
    { days: "Mon – Thu", time: "10:00 – 23:00" },
    { days: "Fri – Sun", time: "10:00 – 02:00" },
  ],
  deliveryFee: 0,
  minimumAge: 18,
};

export async function getSettings(): Promise<StoreSettings> {
  const row = await db.setting.findUnique({ where: { key: "store" } });
  // Fields added after the row was saved fall back to their defaults.
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<StoreSettings> | null) ?? {}) };
}

export async function saveSettings(settings: StoreSettings): Promise<void> {
  const value = JSON.parse(JSON.stringify(settings));
  await db.setting.upsert({ where: { key: "store" }, create: { key: "store", value }, update: { value } });
}
