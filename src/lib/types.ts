/** Shapes passed from the server to client components. Plain data only. */

export interface CatalogVariant {
  id: string;
  label: string;
  price: number;
  inStock: boolean;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  abv: string;
  image: string;
  categorySlug: string;
  categoryName: string;
  /** Photographer and licence for photos from free libraries, shown as a hover tooltip. Empty = none needed. */
  imageCredit: string;
  variants: CatalogVariant[];
}

export interface CatalogCategory {
  slug: string;
  name: string;
  /** Photo for the home-page tile and the category banner. Empty = none uploaded. */
  image: string;
}

export interface HoursLine {
  days: string;
  time: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  /** Shown on every menu page under the title. */
  priceNote: string;
  currency: string;
  phone: string;
  /** Digits only, with country code. Orders are sent here. */
  whatsapp: string;
  email: string;
  city: string;
  hours: HoursLine[];
  /** 0 = the fee is agreed on WhatsApp and not added to the total. */
  deliveryFee: number;
  minimumAge: number;
}

export interface CartLine {
  variantId: string;
  quantity: number;
}
