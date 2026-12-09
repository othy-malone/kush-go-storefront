import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One client per server process; dev hot reload would otherwise open a new pool on every edit.
const globalForDb = globalThis as unknown as { kushgoDb?: PrismaClient };

function client(): PrismaClient {
  if (globalForDb.kushgoDb) return globalForDb.kushgoDb;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  const created = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  globalForDb.kushgoDb = created;
  return created;
}

/**
 * Connects on first use, not when the file is imported, so `next build` works on hosts
 * where DATABASE_URL is only available at run time.
 */
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const real = client();
    const value = Reflect.get(real, property, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
