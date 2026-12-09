// Adds the drinks in prisma/starter-drinks.json to the shop.
//   npm run menu:starter
// Safe to run again: a drink whose slug already exists is left exactly as it is (name, price, photo,
// stock), and a category is matched by its slug or one of its aliases before a new one is created.
import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { slugify } from "../src/lib/format";

type StarterMenu = {
  categories: { slug: string; name: string; aliases?: string[] }[];
  drinks: { category: string; name: string; abv: string; variants: [string, number][] }[];
};

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const menu: StarterMenu = JSON.parse(readFileSync(new URL("../prisma/starter-drinks.json", import.meta.url), "utf8"));

async function main() {
  const categoryIds = new Map<string, string>();
  let categoriesAdded = 0;
  for (const c of menu.categories) {
    let category = await db.category.findFirst({ where: { slug: { in: [c.slug, ...(c.aliases ?? [])] } } });
    if (!category) {
      const last = await db.category.aggregate({ _max: { sortOrder: true } });
      category = await db.category.create({ data: { slug: c.slug, name: c.name, sortOrder: (last._max.sortOrder ?? 0) + 1 } });
      categoriesAdded++;
    }
    categoryIds.set(c.slug, category.id);
  }

  let added = 0;
  let skipped = 0;
  for (const d of menu.drinks) {
    const slug = slugify(d.name);
    const categoryId = categoryIds.get(d.category)!;
    if (await db.product.findUnique({ where: { slug } })) {
      skipped++;
      continue;
    }
    const last = await db.product.aggregate({ where: { categoryId }, _max: { sortOrder: true } });
    await db.product.create({
      data: {
        slug,
        name: d.name,
        abv: d.abv,
        categoryId,
        sortOrder: (last._max.sortOrder ?? 0) + 1,
        variants: { create: d.variants.map(([label, price], i) => ({ label, price, sortOrder: i + 1 })) },
      },
    });
    added++;
  }
  console.log(`Added ${added} drinks and ${categoriesAdded} categories; ${skipped} drinks were already in the shop.`);
}

main().finally(() => db.$disconnect());
