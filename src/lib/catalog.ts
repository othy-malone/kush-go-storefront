import "server-only";
import { connection } from "next/server";
import credits from "@/data/photo-credits.json";
import { db } from "./db";
import type { CatalogCategory, CatalogProduct } from "./types";

export async function getCategories(): Promise<CatalogCategory[]> {
  await connection();
  const rows = await db.category.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return rows.map((c) => ({ slug: c.slug, name: c.name, image: c.image }));
}

const photoCredits = credits as Record<string, { author: string; license: string }>;

/** Library photos must name their photographer and licence. */
function imageCredit(image: string): string {
  const c = photoCredits[image];
  return c ? `Photo: ${c.author}, ${c.license}` : "";
}

/** Everything a shopper can see: active products in active categories, with their sizes. */
export async function getCatalog(): Promise<CatalogProduct[]> {
  await connection();
  const rows = await db.product.findMany({
    where: { active: true, category: { active: true }, variants: { some: {} } },
    include: { category: true, variants: { orderBy: [{ sortOrder: "asc" }, { price: "asc" }] } },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    abv: p.abv,
    image: p.image,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    imageCredit: imageCredit(p.image),
    variants: p.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, inStock: v.inStock })),
  }));
}
