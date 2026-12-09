/** South Sudan. A local number written with a leading 0 (0912 345 678) is stored under this code. */
const HOME_COUNTRY_CODE = "211";

/**
 * Turns any way of writing a phone number into digits with country code, so the same number
 * always finds the same account: "+211 912 345 678", "00211912345678" and "0912345678" all
 * become "211912345678". Returns null when it can't be a phone number.
 */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0") && !trimmed.startsWith("+")) digits = HOME_COUNTRY_CODE + digits.slice(1);
  return /^[1-9]\d{8,14}$/.test(digits) ? digits : null;
}

export function normalizeEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** The login box takes either; anything with an @ is treated as an email. */
export function parseLoginId(input: string): { phone: string } | { email: string } | null {
  if (input.includes("@")) {
    const email = normalizeEmail(input);
    return email ? { email } : null;
  }
  const phone = normalizePhone(input);
  return phone ? { phone } : null;
}

/** "211912345678" -> "+211912345678", for showing a stored number back to its owner. */
export const displayPhone = (digits: string) => `+${digits}`;
