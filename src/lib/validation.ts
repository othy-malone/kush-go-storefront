import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Must be ${max} characters or fewer`);

export const phoneSchema = text(25).regex(/^\+?[\d\s-]{7,25}$/, "Enter a valid phone number");

export const checkoutSchema = z.object({
  customerName: text(80).min(2, "Enter your name"),
  phone: phoneSchema,
  area: text(120).min(2, "Enter your area or neighbourhood"),
  address: text(300).default(""),
  notes: text(500).default(""),
  ageConfirmed: z.literal(true, { error: "Confirm you are of legal drinking age" }),
  lines: z
    .array(z.object({ variantId: text(40).min(1), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Your cart is empty")
    .max(60),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;

export const categorySchema = z.object({
  name: text(40).min(1, "Enter a name"),
  active: z.boolean(),
});

export const productSchema = z.object({
  name: text(80).min(2, "Enter the product name"),
  categoryId: text(40).min(1, "Choose a category"),
  description: text(400),
  abv: text(20),
  image: z.string().regex(/^(\/uploads\/[\w.-]+)?$/, "Invalid image"),
  active: z.boolean(),
  variants: z
    .array(
      z.object({
        id: text(40).optional(),
        label: text(30).min(1, "Every size needs a label, e.g. 750 ml"),
        price: z.number().int("Prices are whole numbers").min(0).max(100_000_000),
        inStock: z.boolean(),
      }),
    )
    .min(1, "Add at least one size and price")
    .max(10),
});

export type ProductInput = z.input<typeof productSchema>;

export const settingsSchema = z.object({
  storeName: text(40).min(1),
  tagline: text(300),
  priceNote: text(200),
  currency: text(6).min(1),
  phone: phoneSchema,
  whatsapp: z.string().transform((s) => s.replace(/\D/g, "")).pipe(z.string().regex(/^[1-9]\d{7,14}$/, "WhatsApp number must be digits with country code, e.g. 254700000000")),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  city: text(60),
  hours: z.array(z.object({ days: text(30), time: text(30) })).max(7),
  deliveryFee: z.number().int().min(0).max(10_000_000),
  minimumAge: z.number().int().min(16).max(25),
});

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form";
}
