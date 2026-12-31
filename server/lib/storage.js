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
  return { buffer, contentType, ext: EXT_BY_MIME[match[1]], base64: match[2].replace(/\s+/g, ""), dataUrl: value.trim() };
}

/**
 * Guarda la foto o la firma como data URL completa en la tabla dni.
 */
export async function uploadDniAsset(userId, kind, dataUrl) {
  if (kind !== "foto" && kind !== "firma") throw new Error("Tipo de asset inválido");
  const parsed = parseImageDataUrl(dataUrl, { field: kind });
  const sb = getSupabase();
  const column = kind === "foto" ? "foto_base64" : "firma_base64";
  const flagColumn = kind === "foto" ? "has_foto" : "has_firma";

  const { error } = await sb
    .from("dni")
    .update({
      [column]: parsed.dataUrl,
      [flagColumn]: true,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) {
    console.error("[storage] upload error:", error);
    throw new HttpError(500, `No se pudo guardar la ${kind} en la base de datos`);
  }
  return true;
}

/**
 * Devuelve las imágenes como data URLs directamente desde la base de datos.
 * Ya no usan URLs firmadas que expiren, así que no hay refreshAfterMs.
 */
export async function getDniAssetUrls(userId) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("dni")
    .select("foto_base64, firma_base64, has_foto, has_firma")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[storage] get error:", error);
    throw new HttpError(500, "No se pudieron leer las imágenes del DNI");
  }

  if (!data) {
    return { fotoUrl: null, firmaUrl: null };
  }

  const fotoUrl = data.has_foto ? data.foto_base64 : null;
  const firmaUrl = data.has_firma ? data.firma_base64 : null;

  return { fotoUrl, firmaUrl };
}

export async function removeUserFolder(userId) {
  const sb = getSupabase();
  const { error } = await sb
    .from("dni")
    .update({
      foto_base64: null,
      firma_base64: null,
      has_foto: false,
      has_firma: false,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) {
    console.error("[storage] No se pudo limpiar las imágenes del usuario:", error);
  }
}
