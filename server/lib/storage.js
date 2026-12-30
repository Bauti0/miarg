import { config } from "../config.js";
import { getSupabase } from "./supabase.js";
import { HttpError } from "./http.js";

const DATA_URL_RE = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const EXT_BY_MIME = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

export function parseImageDataUrl(value, { field = "imagen" } = {}) {
  if (typeof value !== "string") throw new HttpError(400, `La ${field} es inválida`);
  const match = DATA_URL_RE.exec(value.trim());
  if (!match) throw new HttpError(400, `La ${field} debe ser una imagen PNG, JPEG o WebP en base64`);
  const contentType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const buffer = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
  if (!buffer.length) throw new HttpError(400, `La ${field} está vacía`);
  if (buffer.length > MAX_IMAGE_BYTES) throw new HttpError(413, `La ${field} supera el máximo de 8 MB`);
  return { buffer, contentType, ext: EXT_BY_MIME[match[1]] };
}

function bucket() {
  return getSupabase().storage.from(config.storageBucket);
}

/**
 * Guarda la foto o la firma en el bucket privado de Supabase Storage.
 * Los archivos quedan en `<userId>/foto.<ext>` y `<userId>/firma.<ext>`.
 */
export async function uploadDniAsset(userId, kind, dataUrl) {
  if (kind !== "foto" && kind !== "firma") throw new Error("Tipo de asset inválido");
  const parsed = parseImageDataUrl(dataUrl, { field: kind });
  const targetName = `${kind}.${parsed.ext}`;
  const targetPath = `${userId}/${targetName}`;
  const storage = bucket();

  // Si cambió la extensión (por ejemplo jpg → png), borramos el archivo anterior.
  const { data: existing } = await storage.list(userId);
  const stale = (existing ?? [])
    .map((file) => file.name)
    .filter((name) => name.startsWith(`${kind}.`) && name !== targetName);
  if (stale.length) {
    await storage.remove(stale.map((name) => `${userId}/${name}`));
  }

  const { error } = await storage.upload(targetPath, parsed.buffer, {
    contentType: parsed.contentType,
    cacheControl: "0",
    upsert: true,
  });
  if (error) {
    console.error("[storage] upload error:", error);
    const bucketMissing = /bucket/i.test(error.message || "");
    throw new HttpError(
      502,
      bucketMissing
        ? `No se pudo guardar la imagen: falta el bucket privado "${config.storageBucket}". Ejecutá supabase/schema.sql en Supabase.`
        : "No se pudo guardar la imagen del DNI en Supabase Storage",
    );
  }
  return targetPath;
}

/**
 * Devuelve URLs firmadas temporales para la foto y la firma.
 * El cliente vuelve a pedirlas cuando pasó `refreshAfterMs`.
 */
export async function getDniAssetUrls(userId) {
  const storage = bucket();
  const ttl = config.storageSignedUrlTtlSec;

  const { data: files, error: listError } = await storage.list(userId);
  if (listError) {
    console.error("[storage] list error:", listError);
    throw new HttpError(500, "No se pudieron leer las imágenes del DNI");
  }

  async function signedUrlFor(kind) {
    const file = (files ?? []).find((item) => item.name.startsWith(`${kind}.`));
    if (!file) return null;
    const { data, error } = await storage.createSignedUrl(`${userId}/${file.name}`, ttl);
    if (error) {
      console.error(`[storage] signed url error (${kind}):`, error);
      return null;
    }
    return data?.signedUrl ?? null;
  }

  const [fotoUrl, firmaUrl] = await Promise.all([signedUrlFor("foto"), signedUrlFor("firma")]);
  const refreshAfterMs = Math.max(30, ttl - 60) * 1000;
  return {
    fotoUrl,
    firmaUrl,
    ...(fotoUrl || firmaUrl ? { refreshAfterMs } : {}),
  };
}

export async function removeUserFolder(userId) {
  try {
    const storage = bucket();
    const { data: files } = await storage.list(userId);
    if (files?.length) {
      await storage.remove(files.map((file) => `${userId}/${file.name}`));
    }
  } catch (error) {
    console.error("[storage] No se pudo limpiar la carpeta del usuario:", error);
  }
}
