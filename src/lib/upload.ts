import { createHash, randomBytes } from "crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const ATTACHMENT_TYPES = [...IMAGE_TYPES, "application/pdf"];
export const MAX_IMAGE_MB = 10;

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

function cloudinaryEnabled() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
  );
}

function extFor(file: File) {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
    "application/pdf": "pdf",
  };
  return map[file.type] ?? "bin";
}

export class UploadError extends Error {}

export function validateFile(file: File, allowed = IMAGE_TYPES, maxMb = MAX_IMAGE_MB) {
  if (!allowed.includes(file.type)) throw new UploadError(`File type not allowed: ${file.name}`);
  if (file.size > maxMb * 1024 * 1024) throw new UploadError(`File too large (max ${maxMb} MB): ${file.name}`);
}

/** Save a file and return its public URL. Uses Cloudinary when configured, otherwise local disk. */
export async function saveUpload(file: File, folder = "products", allowed = IMAGE_TYPES, maxMb = MAX_IMAGE_MB) {
  validateFile(file, allowed, maxMb);

  if (cloudinaryEnabled()) {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
    const key = process.env.CLOUDINARY_API_KEY!;
    const sec = process.env.CLOUDINARY_API_SECRET!;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const fullFolder = `sekarswiss/${folder}`;
    const signature = createHash("sha1")
      .update(`folder=${fullFolder}&timestamp=${timestamp}${sec}`)
      .digest("hex");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", key);
    fd.append("timestamp", timestamp);
    fd.append("folder", fullFolder);
    fd.append("signature", signature);
    const resourceType = file.type === "application/pdf" ? "raw" : "image";
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/upload`, {
      method: "POST",
      body: fd,
    });
    if (!res.ok) throw new UploadError("Image upload failed. Please try again.");
    const data = (await res.json()) as { secure_url: string };
    return data.secure_url;
  }

  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
  const dir = path.join(UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${extFor(file)}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${safeFolder}/${name}`;
}

export async function deleteUpload(url: string) {
  if (!url.startsWith("/api/uploads/")) return; // Cloudinary/static files are left in place
  const rel = url.replace("/api/uploads/", "");
  const full = path.join(UPLOAD_DIR, rel);
  if (!full.startsWith(UPLOAD_DIR)) return;
  try {
    await unlink(full);
  } catch {
    /* ignore */
  }
}

/** Collect non-empty File entries from a FormData field. */
export function filesFrom(fd: FormData, field: string) {
  return fd.getAll(field).filter((f): f is File => f instanceof File && f.size > 0);
}
