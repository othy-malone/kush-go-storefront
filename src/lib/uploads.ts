import "server-only";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { db } from "@/lib/db";

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

// Photos live in the database (Upload table), so hosts without a permanent disk keep them.
// UPLOAD_DIR is only a read fallback for photos saved before that and not yet imported (npm run uploads:import).
// The bundler must not trace into it; the turbopackIgnore comments stop it treating these paths as project files.
export const uploadDir = () => resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR ?? "./storage/uploads");

export const SAFE_NAME = /^[\w-]+\.(jpg|png|webp)$/;

export const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Works out the image type from the file's bytes, not its name. */
function sniff(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  const ascii = (a: number, b: number) => String.fromCharCode(...bytes.slice(a, b));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export async function saveUpload(file: File): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  if (file.size === 0) return { ok: false, error: "Choose a photo" };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Photo must be 6 MB or smaller" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) return { ok: false, error: "Only JPG, PNG or WebP photos" };
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await db.upload.create({ data: { name, type: CONTENT_TYPES[ext], data: bytes } });
  return { ok: true, path: `/uploads/${name}` };
}

export async function readUpload(name: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  if (!SAFE_NAME.test(name)) return null;
  const row = await db.upload.findUnique({ where: { name } });
  if (row) return { bytes: row.data, type: row.type };
  try {
    const bytes = await readFile(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ uploadDir(), name));
    return { bytes, type: CONTENT_TYPES[name.split(".").pop()!] };
  } catch {
    return null;
  }
}

export async function deleteUpload(publicPath: string): Promise<void> {
  const name = publicPath.replace(/^\/uploads\//, "");
  if (!publicPath.startsWith("/uploads/") || !SAFE_NAME.test(name)) return;
  await db.upload.deleteMany({ where: { name } });
}
