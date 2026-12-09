// Draws a picture for every drink that has no photo yet, and sets it as the drink's photo.
//   npm run menu:photos              draw and save into UPLOAD_DIR, then link them to the drinks
//   npm run menu:photos -- --out DIR only write every drink's picture (drink-<slug>.webp) into DIR; the database is not changed
// A drink that already has a photo (uploaded in Admin) is never touched.
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { drinkSvg, lookFor } from "./drink-art";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const outIndex = process.argv.indexOf("--out");
const outDir = outIndex > 0 ? process.argv[outIndex + 1] : null;
const uploadDir = process.env.UPLOAD_DIR ?? "./storage/uploads";

async function main() {
  const products = await db.product.findMany({
    where: outDir ? {} : { image: "" },
    select: { id: true, slug: true, name: true, abv: true, category: { select: { slug: true } } },
  });
  const dir = outDir ?? uploadDir;
  await mkdir(dir, { recursive: true });
  for (const p of products) {
    // No backdrop: the drink sits directly on the product card, like the background-removed photos.
    const svg = drinkSvg(lookFor(p.slug, p.category.slug), p.name, p.abv, { backdrop: false });
    // Upload names must match [\w-]+.webp; slugs are already lower-case letters, digits and dashes.
    const file = `drink-${p.slug}.webp`;
    await writeFile(join(dir, file), await sharp(Buffer.from(svg)).webp({ quality: 86 }).toBuffer());
    if (!outDir) await db.product.update({ where: { id: p.id }, data: { image: `/uploads/${file}` } });
  }
  console.log(`Drew ${products.length} pictures into ${dir}${outDir ? "" : " and linked them to their drinks"}.`);
}

main().finally(() => db.$disconnect());
