export function money(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString("en-US")}`;
}

/** Turns a display name into a URL slug: "Soft Drinks" -> "soft-drinks". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
