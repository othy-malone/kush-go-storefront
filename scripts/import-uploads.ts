// Copies photos from UPLOAD_DIR (default ./storage/uploads) into the database's Upload table.
//   npm run uploads:import
// Photos already in the database are skipped, so it is safe to run again.
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const SAFE_NAME = /^[\w-]+\.(jpg|png|webp)$/;
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const dir = resolve(process.env.UPLOAD_DIR ?? "./storage/uploads");

async function main() {
  const existing = new Set((await db.upload.findMany({ select: { name: true } })).map((u) => u.name));
  let added = 0;
  for (const name of await readdir(dir).catch(() => [] as string[])) {
    if (!SAFE_NAME.test(name) || existing.has(name)) continue;
    const data = await readFile(join(dir, name));
    await db.upload.create({ data: { name, type: TYPES[name.split(".").pop()!], data } });
    added++;
  }
  console.log(`Imported ${added} photo(s) from ${dir}; ${existing.size} were already in the database.`);
}

main().finally(() => db.$disconnect());
