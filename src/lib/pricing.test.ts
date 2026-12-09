import { describe, expect, it } from "vitest";
import { priceCart, totals } from "./pricing";
import type { CatalogProduct } from "./types";
import { orderMessage, whatsappLink } from "./whatsapp";

const catalog: CatalogProduct[] = [
  {
    id: "p1",
    slug: "jw-black",
    name: "Johnnie Walker Black Label",
    description: "",
    abv: "40% ABV",
    image: "",
    categorySlug: "whisky",
    categoryName: "Whisky",
    imageCredit: "",
    variants: [
      { id: "v750", label: "750 ml", price: 62000, inStock: true },
      { id: "v1l", label: "1 litre", price: 78000, inStock: false },
    ],
  },
];

describe("priceCart", () => {
  it("prices lines from the catalogue", () => {
    const lines = priceCart([{ variantId: "v750", quantity: 2 }], catalog);
    expect(lines).toHaveLength(1);
    expect(lines[0].lineTotal).toBe(124000);
  });

  it("drops sold-out and unknown sizes", () => {
    const lines = priceCart(
      [
        { variantId: "v1l", quantity: 1 },
        { variantId: "gone", quantity: 1 },
      ],
      catalog,
    );
    expect(lines).toHaveLength(0);
  });
});

describe("totals", () => {
  it("adds the delivery fee only when there is something to deliver", () => {
    expect(totals([{ lineTotal: 1000 }], 500)).toEqual({ subtotal: 1000, deliveryFee: 500, total: 1500 });
    expect(totals([], 500)).toEqual({ subtotal: 0, deliveryFee: 0, total: 0 });
  });
});

describe("whatsapp", () => {
  it("builds a wa.me link with digits only", () => {
    expect(whatsappLink("+254 700 000 000")).toBe("https://wa.me/254700000000");
  });

  it("writes the order message", () => {
    const text = orderMessage({
      number: 7,
      customerName: "Ayen",
      phone: "+211 912 000 000",
      area: "Munuki",
      address: "",
      notes: "Cold please",
      currency: "SSP",
      subtotal: 62000,
      deliveryFee: 0,
      total: 62000,
      items: [{ productName: "Johnnie Walker Black Label", variantLabel: "750 ml", quantity: 1, lineTotal: 62000 }],
    });
    expect(text).toContain("New order KG-7");
    expect(text).toContain("1 x Johnnie Walker Black Label (750 ml) - SSP 62,000");
    expect(text).toContain("Delivery: to be confirmed");
    expect(text).not.toContain("Directions:");
    expect(text).toContain("Notes: Cold please");
  });
});
