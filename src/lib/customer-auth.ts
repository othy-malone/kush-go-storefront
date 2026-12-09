import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

/* Shopper accounts. Kept apart from the admin session (auth.ts): different cookie, different table. */

const COOKIE = "kg_customer";
const SESSION_DAYS = 60;

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startCustomerSession(customerId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.customerSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.customerSession.create({ data: { tokenHash: tokenHash(token), customerId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1",
    path: "/",
    expires: expiresAt,
  });
}

export async function endCustomerSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.customerSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
  jar.delete(COOKIE);
}

export async function currentCustomer() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.customerSession.findUnique({ where: { tokenHash: tokenHash(token) }, include: { customer: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return session.customer;
}

/** Use at the top of every account page and account server action. */
export async function requireCustomer(next = "/account") {
  const customer = await currentCustomer();
  if (!customer) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return customer;
}

/** Only same-site paths, so a crafted ?next= link can't send someone to another website after login. */
export function safeNext(value: unknown, fallback = "/account"): string {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : fallback;
}
