import "dotenv/config";
import { defineConfig } from "prisma/config";

// DATABASE_URL may be missing during `npm install`; prisma generate needs no connection.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL ?? "postgresql://localhost/kushgo" },
});
