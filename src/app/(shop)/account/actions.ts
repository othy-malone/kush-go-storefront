"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { loginLocked, recordLogin } from "@/lib/auth";
import { endCustomerSession, requireCustomer, safeNext, startCustomerSession } from "@/lib/customer-auth";
import { normalizeEmail, normalizePhone, parseLoginId } from "@/lib/customer-identity";
import { db } from "@/lib/db";
import { CUSTOMER_MIN_PASSWORD_LENGTH, FAKE_HASH, checkPassword, hashPassword } from "@/lib/password";

/** `values` hands back what was typed (never passwords), so the form can show it again after React resets it. */
export type AccountResult = ({ ok: true; message?: string } | { ok: false; error: string }) & { values?: Record<string, string> };

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Reads the phone and email boxes. At least one is needed; whatever is typed must be valid. */
function contactDetails(form: FormData): { phone: string | null; email: string | null } | { error: string } {
  const phoneText = field(form, "phone");
  const emailText = field(form, "email");
  if (!phoneText && !emailText) return { error: "Enter a phone number or an email" };
  const phone = phoneText ? normalizePhone(phoneText) : null;
  if (phoneText && !phone) return { error: "Enter a valid phone number, e.g. 0912 345 678 or +211 912 345 678" };
  const email = emailText ? normalizeEmail(emailText) : null;
  if (emailText && !email) return { error: "Enter a valid email" };
  return { phone, email };
}

/** Names the detail that already belongs to another account, or null if both are free. */
async function takenBy(phone: string | null, email: string | null, exceptId?: string): Promise<string | null> {
  const others = await db.customer.findMany({
    where: { OR: [...(phone ? [{ phone }] : []), ...(email ? [{ email }] : [])], NOT: exceptId ? { id: exceptId } : undefined },
    select: { phone: true, email: true },
  });
  if (others.some((c) => phone && c.phone === phone)) return "phone number";
  if (others.some((c) => email && c.email === email)) return "email";
  return null;
}

/** Two sign-ups for the same number at the same moment: the unique index stops the second one. */
const isUniqueClash = (error: unknown) => (error as { code?: string })?.code === "P2002";

async function trySignUp(form: FormData): Promise<AccountResult> {
  const name = field(form, "name");
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Enter your name" };
  const contact = contactDetails(form);
  if ("error" in contact) return { ok: false, error: contact.error };
  const password = String(form.get("password") ?? "");
  if (password.length < CUSTOMER_MIN_PASSWORD_LENGTH) return { ok: false, error: `Password must be at least ${CUSTOMER_MIN_PASSWORD_LENGTH} characters` };
  if (password.length > 200) return { ok: false, error: "Password is too long" };
  if (password !== String(form.get("repeat") ?? "")) return { ok: false, error: "The passwords don't match" };

  const taken = await takenBy(contact.phone, contact.email);
  if (taken) return { ok: false, error: `An account with this ${taken} already exists. Log in instead.` };
  let customerId: string;
  try {
    const created = await db.customer.create({ data: { name, ...contact, passwordHash: await hashPassword(password) } });
    customerId = created.id;
  } catch (error) {
    if (isUniqueClash(error)) return { ok: false, error: "An account with these details already exists. Log in instead." };
    throw error;
  }
  await startCustomerSession(customerId);
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

async function tryLogIn(form: FormData): Promise<AccountResult> {
  const idText = field(form, "id");
  const password = String(form.get("password") ?? "");
  if (!idText || !password) return { ok: false, error: "Enter your phone or email and your password" };
  const id = parseLoginId(idText);
  if (!id) return { ok: false, error: "Enter a valid phone number or email" };
  const lockKey = `customer:${"phone" in id ? id.phone : id.email}`;
  if (loginLocked(lockKey)) return { ok: false, error: "Too many wrong attempts. Try again in 15 minutes." };

  const customer = await db.customer.findUnique({ where: "phone" in id ? { phone: id.phone } : { email: id.email } });
  const valid = await checkPassword(password, customer?.passwordHash ?? FAKE_HASH);
  recordLogin(lockKey, Boolean(customer && valid));
  if (!customer || !valid) return { ok: false, error: "Wrong phone/email or password" };
  await startCustomerSession(customer.id);
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function logOut(): Promise<void> {
  await endCustomerSession();
  revalidatePath("/", "layout");
  redirect("/");
}

async function tryUpdateProfile(form: FormData): Promise<AccountResult> {
  const customer = await requireCustomer();
  const name = field(form, "name");
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Enter your name" };
  const contact = contactDetails(form);
  if ("error" in contact) return { ok: false, error: contact.error };
  const area = field(form, "area").slice(0, 120);
  const address = field(form, "address").slice(0, 300);

  const taken = await takenBy(contact.phone, contact.email, customer.id);
  if (taken) return { ok: false, error: `That ${taken} belongs to another account` };
  try {
    await db.customer.update({ where: { id: customer.id }, data: { name, ...contact, area, address } });
  } catch (error) {
    if (isUniqueClash(error)) return { ok: false, error: "That phone number or email belongs to another account" };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Details saved" };
}

export async function changeCustomerPassword(_prev: AccountResult | null, form: FormData): Promise<AccountResult> {
  const customer = await requireCustomer();
  const fresh = String(form.get("newPassword") ?? "");
  if (!(await checkPassword(String(form.get("current") ?? ""), customer.passwordHash))) return { ok: false, error: "Current password is wrong" };
  if (fresh.length < CUSTOMER_MIN_PASSWORD_LENGTH) return { ok: false, error: `New password must be at least ${CUSTOMER_MIN_PASSWORD_LENGTH} characters` };
  if (fresh.length > 200) return { ok: false, error: "Password is too long" };
  if (fresh !== String(form.get("repeat") ?? "")) return { ok: false, error: "The new passwords don't match" };
  await db.customer.update({ where: { id: customer.id }, data: { passwordHash: await hashPassword(fresh), sessions: { deleteMany: {} } } });
  await startCustomerSession(customer.id);
  return { ok: true, message: "Password changed. Other devices were logged out." };
}

const typed = (form: FormData, names: string[]) => Object.fromEntries(names.map((name) => [name, String(form.get(name) ?? "")]));

export async function signUp(_prev: AccountResult | null, form: FormData): Promise<AccountResult> {
  return { ...(await trySignUp(form)), values: typed(form, ["name", "phone", "email"]) };
}

export async function logIn(_prev: AccountResult | null, form: FormData): Promise<AccountResult> {
  return { ...(await tryLogIn(form)), values: typed(form, ["id"]) };
}

export async function updateProfile(_prev: AccountResult | null, form: FormData): Promise<AccountResult> {
  return { ...(await tryUpdateProfile(form)), values: typed(form, ["name", "phone", "email", "area", "address"]) };
}
