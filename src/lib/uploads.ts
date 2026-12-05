import "server-only";
import { randomBytes } from "crypto";
import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";

const MAX_BYTES = 5 * 1024 * 1024;

export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR || "./uploads");
}

function sniff(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", mime: "image/png" };
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP")
    return { ext: "webp", mime: "image/webp" };
  return null;
}

/** Enregistre une image après vérification du type réel (octets magiques) et de la taille. */
export async function saveImage(file: File | null): Promise<{ path?: string; error?: string }> {
  if (!file || file.size === 0) return {};
  if (file.size > MAX_BYTES) return { error: "L’image dépasse 5 Mo." };
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) return { error: "Format d’image non accepté (JPEG, PNG ou WebP)." };
  const name = `${randomBytes(16).toString("hex")}.${kind.ext}`;
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(path.join(uploadDir(), name), buf);
  return { path: name };
}

export async function readImage(name: string): Promise<{ buf: Buffer; mime: string } | null> {
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(name)) return null;
  try {
    const buf = await readFile(path.join(uploadDir(), name));
    const kind = sniff(buf);
    return kind ? { buf, mime: kind.mime } : null;
  } catch {
    return null;
  }
}

export function imageUrl(p: string | null | undefined) {
  return p ? `/media/${p}` : null;
}
