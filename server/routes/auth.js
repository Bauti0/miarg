import { Router } from "express";
import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { getSupabase } from "../lib/supabase.js";
import { setSessionCookie, clearSessionCookie, signSessionToken } from "../lib/auth.js";
import { cleanString, HttpError, isValidEmail } from "../lib/http.js";
import {
  createBaseUser,
  deleteUserCompletely,
  findUserByEmailForLogin,
  getAuthAccount,
  getUserById,
  mapUser,
  setDniAssetFlag,
  upsertDni,
} from "../lib/users.js";
import { parseImageDataUrl, removeUserFolder, uploadDniAsset } from "../lib/storage.js";

export const authRouter = Router();

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

authRouter.post("/register", async (req, res) => {
  const body = req.body ?? {};
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email)) throw new HttpError(400, "Ingresá un email válido");
  if (password.length < 6) throw new HttpError(400, "La contraseña debe tener al menos 6 caracteres");
  if (password.length > 200) throw new HttpError(400, "La contraseña es demasiado larga");

  const nombre = cleanString(body.nombre, { max: 120 });
  const apellido = cleanString(body.apellido, { max: 120 });
  const dniNumero = cleanString(body.dniNumero, { max: 20 });
  if (!nombre || !apellido) throw new HttpError(400, "Ingresá tu nombre y apellido");
  if (!/^\d{6,9}$/.test(dniNumero)) throw new HttpError(400, "Ingresá un número de DNI válido (solo números)");

  const sexo = cleanString(body.sexo, { max: 1 }).toUpperCase();
  if (sexo !== "M" && sexo !== "F") throw new HttpError(400, "Seleccioná tu sexo");

  const fechaNacimiento = cleanString(body.nacimiento, { max: 10 });
  const fechaEmision = cleanString(body.fechaEmision, { max: 10 });
  for (const [label, value] of [
    ["nacimiento", fechaNacimiento],
    ["fecha de emisión", fechaEmision],
  ]) {
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new HttpError(400, `La fecha de ${label} es inválida`);
  }

  // Validamos las imágenes antes de crear la cuenta para poder responder 400 sin basura.
  if (body.foto) parseImageDataUrl(body.foto, { field: "foto" });
  if (body.firma) parseImageDataUrl(body.firma, { field: "firma" });

  const existing = await findUserByEmailForLogin(email);
  if (existing) throw new HttpError(409, "El email ya está registrado");

  const passwordHash = await bcrypt.hash(password, 12);
  let userId = null;
  try {
    const created = await createBaseUser({
      email,
      passwordHash,
      isAdmin: config.adminEmails.includes(email),
    });
    userId = created.id;

    const dniFields = {
      nombre,
      apellido,
      dniNumero,
      domicilio: cleanString(body.domicilio, { max: 300 }),
      nacimiento: fechaNacimiento,
      fechaEmision,
      sexo,
      tramiteNumero: cleanString(body.tramiteNumero, { max: 60 }),
      ejemplar: cleanString(body.ejemplar, { max: 10 }),
    };
    await upsertDni(userId, dniFields);

    const flags = {};
    if (body.foto) {
      await uploadDniAsset(userId, "foto", body.foto);
      flags.has_foto = true;
    }
    if (body.firma) {
      await uploadDniAsset(userId, "firma", body.firma);
      flags.has_firma = true;
    }
    if (flags.has_foto) await setDniAssetFlag(userId, "foto", true);
    if (flags.has_firma) await setDniAssetFlag(userId, "firma", true);

    // El usuario queda activo automáticamente al registrarse (sin tokens ni activación).
    const sb = getSupabase();
    await sb
      .from("users")
      .update({
        is_active: true,
        activated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    const account = await getAuthAccount(userId);
    setSessionCookie(res, signSessionToken(account));
    const userRow = await getUserById(userId);
    return res.status(201).json({ user: mapUser(userRow) });
  } catch (error) {
    if (userId) {
      await deleteUserCompletely(userId);
      await removeUserFolder(userId);
    }
    throw error;
  }
});

authRouter.post("/login", async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password) throw new HttpError(400, "Ingresá tu email y contraseña");

  const row = await findUserByEmailForLogin(email);
  const valid = row ? await bcrypt.compare(password, row.password_hash) : false;
  if (!row || !valid) throw new HttpError(401, "Email o contraseña incorrectos");

  const account = { id: row.id, email: row.email, is_admin: row.is_admin };
  setSessionCookie(res, signSessionToken(account));
  const fresh = (await getUserById(row.id)) ?? row;
  return res.json({ user: mapUser(fresh) });
});

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  return res.json({ success: true });
});
