// Creates an admin, or sets a new password if the username exists.
//   npm run admin:create
// Everything is typed at the prompts. The password is hidden while typing, asked twice,
// never printed, and only its scrypt hash is stored.
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { MIN_PASSWORD_LENGTH, hashPassword } from "../src/lib/password";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

// Terminal output goes through this stream so the echo of typed characters can be switched off.
let muted = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (!muted) process.stdout.write(chunk, encoding);
    callback();
  },
});
// One interface for every question, so lines typed ahead (or piped in) are not lost between prompts.
const rl = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });

async function ask(question: string): Promise<string> {
  return rl.question(question);
}

async function askHidden(question: string): Promise<string> {
  const answer = rl.question(question); // writes the prompt immediately; everything echoed after this is muted
  muted = true;
  try {
    return await answer;
  } finally {
    muted = false;
    process.stdout.write("\n");
  }
}

/** Database name and host only, so the person can check where the admin is going. Never the password. */
function describeDatabase(url: string | undefined): string {
  try {
    const parsed = new URL(url ?? "");
    return `${parsed.pathname.slice(1)} on ${parsed.hostname}:${parsed.port || "5432"}`;
  } catch {
    return "(DATABASE_URL is not set)";
  }
}

async function main() {
  console.log(`Database: ${describeDatabase(process.env.DATABASE_URL)}`);
  const username = (await ask("Admin username: ")).trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) throw new Error("Username must be 3-40 letters, numbers, dots, dashes or underscores.");

  const password = await askHidden(`Password (at least ${MIN_PASSWORD_LENGTH} characters, hidden): `);
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters. Nothing was saved.`);
  const repeat = await askHidden("Repeat password: ");
  if (repeat !== password) throw new Error("The passwords don't match. Nothing was saved.");

  const passwordHash = await hashPassword(password);
  const existing = await db.admin.findUnique({ where: { username } });
  if (existing) {
    await db.admin.update({ where: { id: existing.id }, data: { passwordHash, sessions: { deleteMany: {} } } });
    console.log(`Password changed for ${username}; their other sessions were signed out.`);
  } else {
    await db.admin.create({ data: { username, passwordHash } });
    console.log(`Admin ${username} created. Sign in at /admin`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await db.$disconnect();
  });
