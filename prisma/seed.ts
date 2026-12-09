// Starting menu for a new database: the categories and the whisky shown in the original design.
// Safe to run again; it only fills an empty database.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const categories = ["Whisky", "Vodka", "Gin", "Beer", "Wine", "Tequila", "Rum", "Brandy", "Soft Drinks", "Extras"];

const whisky = [
  { slug: "johnnie-walker-black-label", name: "Johnnie Walker Black Label", variants: [["750 ml", 62000], ["1 litre", 78000]] },
  { slug: "johnnie-walker-red-label", name: "Johnnie Walker Red Label", variants: [["750 ml", 38000]] },
  { slug: "jameson-irish-whiskey", name: "Jameson Irish Whiskey", variants: [["750 ml", 45000], ["350 ml", 24000]] },
] as const;

async function main() {
  if ((await db.category.count()) > 0) {
    console.log("Database already has a menu; nothing seeded.");
    return;
  }
  for (const [index, name] of categories.entries()) {
    await db.category.create({ data: { slug: name.toLowerCase().replace(/\s+/g, "-"), name, sortOrder: index + 1 } });
  }
  const whiskyCategory = await db.category.findUniqueOrThrow({ where: { slug: "whisky" } });
  for (const [index, p] of whisky.entries()) {
    await db.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        abv: "40% ABV",
        sortOrder: index + 1,
        categoryId: whiskyCategory.id,
        variants: { create: p.variants.map(([label, price], i) => ({ label, price, sortOrder: i + 1 })) },
      },
    });
  }
  console.log(`Seeded ${categories.length} categories and ${whisky.length} products.`);
}

main().finally(() => db.$disconnect());
