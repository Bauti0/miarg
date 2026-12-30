import { Router } from "express";
import { config } from "../config.js";
import { requireSelf } from "../lib/auth.js";
import { cleanString, HttpError, parseUuid } from "../lib/http.js";
import {
  getDniAssetUrls,
  parseImageDataUrl,
  uploadDniAsset,
} from "../lib/storage.js";
import { getUserById, mapUser, activateFreeDni, rpcDeactivateToken, upsertDni } from "../lib/users.js";

export const userRouter = Router();

function requireUuid(value) {
  const id = parseUuid(String(value ?? ""));
  if (!id) throw new HttpError(404, "Usuario no encontrado");
  return id;
}

// ── Usuario ────────────────────────────────────────────────────────────────

userRouter.get("/user/:id", requireSelf, async (req, res) => {
  const id = requireUuid(req.params.id);
  const row = await getUserById(id);
  if (!row) throw new HttpError(404, "Usuario no encontrado");
  return res.json({ user: mapUser(row) });
});

// ── DNI ────────────────────────────────────────────────────────────────────

userRouter.put("/dni/:id", requireSelf, async (req, res) => {
  const id = requireUuid(req.params.id);
  const current = await getUserById(id);
  if (!current) throw new HttpError(404, "Usuario no encontrado");

  const body = req.body ?? {};
  const patch = {};
  const stringFields = {
    nombre: 120,
    apellido: 120,
    dniNumero: 20,
    domicilio: 300,
    tramiteNumero: 60,
    ejemplar: 10,
    sexo: 10,
  };
  for (const [key, max] of Object.entries(stringFields)) {
    if (body[key] !== undefined) patch[key] = cleanString(body[key], { max });
  }
  for (const key of ["nacimiento", "fechaEmision"]) {
    if (body[key] !== undefined) {
      const value = cleanString(body[key], { max: 10 });
      if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new HttpError(400, "La fecha ingresada es inválida");
      }
      patch[key] = value;
    }
  }
  if (patch.dniNumero !== undefined && !/^\d{6,9}$/.test(patch.dniNumero)) {
    throw new HttpError(400, "Ingresá un número de DNI válido (solo números)");
  }

  // Validar imágenes antes de tocar Storage.
  if (body.foto) parseImageDataUrl(body.foto, { field: "foto" });
  if (body.firma) parseImageDataUrl(body.firma, { field: "firma" });

  const extraColumns = {};
  if (body.foto) {
    await uploadDniAsset(id, "foto", body.foto);
    extraColumns.has_foto = true;
  }
  if (body.firma) {
    await uploadDniAsset(id, "firma", body.firma);
    extraColumns.has_firma = true;
  }

  await upsertDni(id, patch, extraColumns);
  const updated = await getUserById(id);
  return res.json({ success: true, user: mapUser(updated) });
});

userRouter.get("/dni/:id/assets", requireSelf, async (req, res) => {
  const id = requireUuid(req.params.id);
  const row = await getUserById(id);
  if (!row) throw new HttpError(404, "Usuario no encontrado");
  if (!row.is_active) throw new HttpError(403, "El DNI digital no está activo");
  const urls = await getDniAssetUrls(id);
  return res.json(urls);
});

// ── Activación gratuita ──────────────────────────────────────────────────────

userRouter.post("/activate", requireSelf, async (req, res) => {
  const id = requireUuid(req.body?.userId);
  const result = await activateFreeDni(id);
  return res.json({
    success: true,
    isActive: result.isActive,
    activatedAt: result.activatedAt ?? null,
    message: result.message || "Documento activado correctamente",
  });
});

userRouter.post("/deactivate", requireSelf, async (req, res) => {
  const id = requireUuid(req.body?.userId);
  const activatedAt = typeof req.body?.activatedAt === "string" ? req.body.activatedAt : "";
  if (!activatedAt || Number.isNaN(Date.parse(activatedAt))) {
    throw new HttpError(400, "Falta la fecha de activación");
  }
  const result = await rpcDeactivateToken(id, activatedAt);
  if (result?.conflict) {
    return res.status(409).json({
      isActive: true,
      activatedAt: result.activatedAt ?? null,
      error: result.error || "La activación cambió mientras se procesaba el vencimiento",
    });
  }
  if (!result?.success) {
    throw new HttpError(400, result?.error || "No se pudo guardar el vencimiento");
  }
  return res.json({
    success: true,
    isActive: false,
    activatedAt: null,
  });
});

// ── Quita de fondo: BGNinja (API gratuita, sin clave) ───────────────────────

userRouter.post("/remove-bg", async (req, res) => {
  const parsed = parseImageDataUrl(req.body?.image, { field: "imagen" });

  const form = new FormData();
  form.append("file", new Blob([parsed.buffer], { type: parsed.contentType }), `imagen.${parsed.ext}`);
  // BGNinja pide un identificador corto de la integración en el campo `src`.
  form.append("src", config.bgRemovalSrc);

  let response;
  try {
    response = await fetch(config.bgRemovalApiUrl, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(120_000),
    });
  } catch (error) {
    console.error("[remove-bg] BGNinja fetch error:", error);
    throw new HttpError(502, "No se pudo conectar con el servicio para quitar el fondo");
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const payload = await response.json();
      detail = payload?.error || payload?.detail || detail;
    } catch {
      // respuesta no JSON
    }
    console.error(`[remove-bg] BGNinja ${response.status}: ${detail}`);
    if (response.status === 400) {
      throw new HttpError(400, "BGNinja no pudo leer la imagen (formato inválido o dañado)");
    }
    if (response.status === 402) {
      throw new HttpError(429, "Se agotó el límite diario gratuito de BGNinja (10 imágenes por día)");
    }
    if (response.status === 413) {
      throw new HttpError(413, "La imagen supera el límite de BGNinja (99 MB o 30 megapíxeles)");
    }
    if (response.status === 422) {
      throw new HttpError(400, "No se recibió ninguna imagen para quitar el fondo");
    }
    if (response.status === 429) {
      throw new HttpError(429, "BGNinja está procesando otras imágenes; probá de nuevo en unos segundos");
    }
    throw new HttpError(502, "BGNinja no pudo procesar la imagen");
  }

  const resultBuffer = Buffer.from(await response.arrayBuffer());
  const contentType = (response.headers.get("content-type") || "image/png").split(";")[0].trim();
  if (!contentType.startsWith("image/")) {
    throw new HttpError(502, "BGNinja devolvió una respuesta inesperada");
  }
  return res.json({ image: `data:${contentType};base64,${resultBuffer.toString("base64")}` });
});
