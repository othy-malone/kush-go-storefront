import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

const COOKIE = "kg_admin";
const SESSION_DAYS = 14;

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(adminId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({ data: { tokenHash: tokenHash(token), adminId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: tokenHash(token) } });
  jar.delete(COOKIE);
}

export async function currentAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { tokenHash: tokenHash(token) }, include: { admin: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return { id: session.admin.id, username: session.admin.username, passwordHash: session.admin.passwordHash };
}

/** Use at the top of every admin page and admin server action. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/* Login attempts per username, in memory: 8 failures lock that name for 15 minutes. */
const attempts = new Map<string, { count: number; since: number }>();
const WINDOW = 15 * 60_000;

export function loginLocked(username: string): boolean {
  const entry = attempts.get(username.toLowerCase());
  if (!entry) return false;
  if (Date.now() - entry.since > WINDOW) {
    attempts.delete(username.toLowerCase());
    return false;
  }
  return entry.count >= 8;
}

export function recordLogin(username: string, ok: boolean): void {
  const key = username.toLowerCase();
  if (ok) return void attempts.delete(key);
  const entry = attempts.get(key);
  if (!entry || Date.now() - entry.since > WINDOW) attempts.set(key, { count: 1, since: Date.now() });
  else entry.count++;
}
