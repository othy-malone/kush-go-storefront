"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { OrderStatus } from "@/generated/prisma/enums";
import { endSession, loginLocked, recordLogin, requireAdmin, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { FAKE_HASH, MIN_PASSWORD_LENGTH, checkPassword, hashPassword } from "@/lib/password";
import { saveSettings } from "@/lib/settings";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { categorySchema, firstError, productSchema, settingsSchema, type ProductInput } from "@/lib/validation";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

/** Paths that pages already use, so a category can never be given one of them. */
const RESERVED_SLUGS = new Set(["account", "admin", "checkout", "contact", "order", "uploads", "api", "search", "cart", "menu"]);

const refreshShop = () => revalidatePath("/", "layout");

/* ---------- Sign in / out ---------- */

export async function login(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { ok: false, error: "Enter your username and password" };
  if (loginLocked(username)) return { ok: false, error: "Too many wrong attempts. Try again in 15 minutes." };
  const admin = await db.admin.findUnique({ where: { username } });
  const valid = await checkPassword(password, admin?.passwordHash ?? FAKE_HASH);
  recordLogin(username, Boolean(admin && valid));
  if (!admin || !valid) return { ok: false, error: "Wrong username or password" };
  await startSession(admin.id);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (!(await checkPassword(current, admin.passwordHash))) return { ok: false, error: "Current password is wrong" };
  if (next.length < MIN_PASSWORD_LENGTH) return { ok: false, error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  if (next !== String(form.get("repeat") ?? "")) return { ok: false, error: "The new passwords don't match" };
  await db.admin.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(next), sessions: { deleteMany: {} } } });
  await startSession(admin.id);
  return { ok: true, message: "Password changed. Other devices were signed out." };
}

/* ---------- Orders ---------- */

export async function setOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  await requireAdmin();
  if (!Object.values(OrderStatus).includes(status as OrderStatus)) return { ok: false, error: "Unknown status" };
  await db.order.update({ where: { id: orderId }, data: { status: status as OrderStatus } });
  revalidatePath("/admin");
  return { ok: true };
}

/* ---------- Products ---------- */

async function uniqueProductSlug(name: string, exceptId?: string): Promise<string> {
  const base = slugify(name) || "drink";
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await db.product.findUnique({ where: { slug } });
    if (!clash || clash.id === exceptId) return slug;
    slug = `${base}-${n}`;
  }
}

export async function saveProduct(productId: string | null, input: ProductInput): Promise<ActionResult & { id?: string }> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const data = parsed.data;
  if (!(await db.category.findUnique({ where: { id: data.categoryId } }))) return { ok: false, error: "Choose a category" };

  const fields = { name: data.name, categoryId: data.categoryId, description: data.description, abv: data.abv, image: data.image, active: data.active };
  const variantRows = data.variants.map((v, index) => ({ label: v.label, price: v.price, inStock: v.inStock, sortOrder: index + 1 }));

  if (!productId) {
    const last = await db.product.aggregate({ where: { categoryId: data.categoryId }, _max: { sortOrder: true } });
    const created = await db.product.create({
      data: { ...fields, slug: await uniqueProductSlug(data.name), sortOrder: (last._max.sortOrder ?? 0) + 1, variants: { create: variantRows } },
    });
    refreshShop();
    return { ok: true, id: created.id };
  }

  const existing = await db.product.findUnique({ where: { id: productId }, include: { variants: true } });
  if (!existing) return { ok: false, error: "This product was deleted" };
  const keepIds = new Set(data.variants.map((v) => v.id).filter(Boolean));
  await db.$transaction(async (tx) => {
    await tx.product.update({ where: { id: productId }, data: { ...fields, slug: await uniqueProductSlug(data.name, productId) } });
    // Sizes keep their ids when edited, so carts that already hold them stay valid.
    await tx.variant.deleteMany({ where: { productId, id: { notIn: [...keepIds] as string[] } } });
    for (const [index, v] of data.variants.entries()) {
      const row = variantRows[index];
      if (v.id && existing.variants.some((e) => e.id === v.id)) await tx.variant.update({ where: { id: v.id }, data: row });
      else await tx.variant.create({ data: { ...row, productId } });
    }
  });
  if (existing.image && existing.image !== data.image) await deleteUpload(existing.image);
  refreshShop();
  return { ok: true, id: productId };
}

export async function deleteProduct(productId: string): Promise<void> {
  await requireAdmin();
  const product = await db.product.delete({ where: { id: productId } }).catch(() => null);
  if (product?.image) await deleteUpload(product.image);
  refreshShop();
  redirect("/admin/products");
}

export async function toggleVariantStock(variantId: string, inStock: boolean): Promise<ActionResult> {
  await requireAdmin();
  await db.variant.update({ where: { id: variantId }, data: { inStock } });
  refreshShop();
  return { ok: true };
}

export async function toggleProductActive(productId: string, active: boolean): Promise<ActionResult> {
  await requireAdmin();
  await db.product.update({ where: { id: productId }, data: { active } });
  refreshShop();
  return { ok: true };
}

export async function moveProduct(productId: string, direction: -1 | 1): Promise<void> {
  await requireAdmin();
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) return;
  const siblings = await db.product.findMany({ where: { categoryId: product.categoryId }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  const from = siblings.findIndex((p) => p.id === productId);
  const to = from + direction;
  if (to < 0 || to >= siblings.length) return;
  [siblings[from], siblings[to]] = [siblings[to], siblings[from]];
  await db.$transaction(siblings.map((p, i) => db.product.update({ where: { id: p.id }, data: { sortOrder: i + 1 } })));
  refreshShop();
}

export async function uploadPhoto(form: FormData): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File)) return { ok: false, error: "Choose a photo" };
  return saveUpload(file);
}

/* ---------- Categories ---------- */

export async function createCategory(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({ name: form.get("name"), active: true });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const slug = slugify(parsed.data.name);
  if (!slug || RESERVED_SLUGS.has(slug)) return { ok: false, error: "Choose a different name" };
  if (await db.category.findUnique({ where: { slug } })) return { ok: false, error: "That category already exists" };
  const last = await db.category.aggregate({ _max: { sortOrder: true } });
  await db.category.create({ data: { name: parsed.data.name, slug, sortOrder: (last._max.sortOrder ?? 0) + 1 } });
  refreshShop();
  return { ok: true, message: `${parsed.data.name} added` };
}

export async function updateCategory(categoryId: string, name: string, active: boolean): Promise<ActionResult> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({ name, active });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  // The web address (slug) stays the same on rename so shared links keep working.
  await db.category.update({ where: { id: categoryId }, data: parsed.data });
  refreshShop();
  return { ok: true };
}

/** Sets or clears (empty string) a category's photo. Saved straight away; the old file is removed. */
export async function setCategoryImage(categoryId: string, image: string): Promise<ActionResult> {
  await requireAdmin();
  if (!/^(\/uploads\/[\w.-]+)?$/.test(image)) return { ok: false, error: "Invalid image" };
  const existing = await db.category.findUnique({ where: { id: categoryId } });
  if (!existing) return { ok: false, error: "That category no longer exists" };
  await db.category.update({ where: { id: categoryId }, data: { image } });
  if (existing.image && existing.image !== image) await deleteUpload(existing.image);
  refreshShop();
  return { ok: true };
}

export async function moveCategory(categoryId: string, direction: -1 | 1): Promise<void> {
  await requireAdmin();
  const all = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  const from = all.findIndex((c) => c.id === categoryId);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= all.length) return;
  [all[from], all[to]] = [all[to], all[from]];
  await db.$transaction(all.map((c, i) => db.category.update({ where: { id: c.id }, data: { sortOrder: i + 1 } })));
  refreshShop();
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  await requireAdmin();
  const count = await db.product.count({ where: { categoryId } });
  if (count > 0) return { ok: false, error: `Move or delete its ${count} product${count === 1 ? "" : "s"} first` };
  const category = await db.category.delete({ where: { id: categoryId } });
  if (category.image) await deleteUpload(category.image);
  refreshShop();
  return { ok: true };
}

/* ---------- Settings ---------- */

export async function updateSettings(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  await saveSettings(parsed.data);
  refreshShop();
  return { ok: true, message: "Settings saved" };
}
