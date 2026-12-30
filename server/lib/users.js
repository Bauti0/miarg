import { getSupabase } from "./supabase.js";
import { HttpError } from "./http.js";

export const DAY_MS = 86_400_000;

const USER_SELECT = "id,email,is_admin,is_active,activated_at,created_at,dni(*)";
const USER_SELECT_WITH_PASSWORD = `${USER_SELECT},password_hash`;

function first(value) {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

export function mapDni(raw) {
  const dni = first(raw);
  if (!dni) return null;
  return {
    nombre: dni.nombre ?? "",
    apellido: dni.apellido ?? "",
    dniNumero: dni.dni_numero ?? "",
    domicilio: dni.domicilio ?? "",
    nacimiento: dni.nacimiento ?? "",
    fechaEmision: dni.fecha_emision ?? "",
    sexo: dni.sexo ?? "",
    tramiteNumero: dni.tramite_numero ?? "",
    ejemplar: dni.ejemplar ?? "",
  };
}

export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    isActive: Boolean(row.is_active),
    activatedAt: row.activated_at ?? null,
    createdAt: row.created_at ?? null,
    expiresAt: row.activated_at ? new Date(new Date(row.activated_at).getTime() + DAY_MS).toISOString() : null,
    dni: mapDni(row.dni),
  };
}

function dbError(error, fallback = "Error de base de datos") {
  console.error(`[db] ${fallback}:`, error);
  return new HttpError(500, fallback);
}

export async function expireOverdueActivations() {
  const sb = getSupabase();
  const cutoff = new Date(Date.now() - DAY_MS).toISOString();
  const { error } = await sb
    .from("users")
    .update({ is_active: false, activated_at: null, updated_at: new Date().toISOString() })
    .eq("is_active", true)
    .not("activated_at", "is", null)
    .lte("activated_at", cutoff);
  if (error) console.error("[db] No se pudieron expirar activaciones vencidas:", error);
}

async function expireIfNeeded(row) {
  if (!row?.is_active || !row.activated_at) return row;
  if (Date.parse(row.activated_at) + DAY_MS > Date.now()) return row;
  const sb = getSupabase();
  const { data, error } = await sb
    .from("users")
    .update({ is_active: false, activated_at: null, updated_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("is_active", true)
    .eq("activated_at", row.activated_at)
    .select(USER_SELECT)
    .maybeSingle();
  if (error) {
    console.error("[db] No se pudo expirar la activación:", error);
    return row;
  }
  if (data) return data;
  return getUserRow(row.id);
}

export async function getUserRow(id) {
  const sb = getSupabase();
  const { data, error } = await sb.from("users").select(USER_SELECT).eq("id", id).maybeSingle();
  if (error) throw dbError(error, "No se pudo consultar el usuario");
  return data ?? null;
}

/** Fila cruda del usuario, expirando la activación si ya pasaron las 24 h. */
export async function getUserById(id) {
  return expireIfNeeded(await getUserRow(id));
}

export async function getAuthAccount(id) {
  const sb = getSupabase();
  const { data, error } = await sb.from("users").select("id,email,is_admin").eq("id", id).maybeSingle();
  if (error) throw dbError(error, "No se pudo validar la sesión");
  return data ?? null;
}

export async function findUserByEmailForLogin(email) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("users")
    .select(USER_SELECT_WITH_PASSWORD)
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (error) throw dbError(error, "No se pudo consultar el usuario");
  return data ?? null;
}

export async function createBaseUser({ email, passwordHash, isAdmin }) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("users")
    .insert({ email, password_hash: passwordHash, is_admin: Boolean(isAdmin) })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") throw new HttpError(409, "El email ya está registrado");
    throw dbError(error, "No se pudo crear la cuenta");
  }
  return data;
}

const DNI_COLUMN_MAP = {
  nombre: "nombre",
  apellido: "apellido",
  dniNumero: "dni_numero",
  domicilio: "domicilio",
  nacimiento: "nacimiento",
  fechaEmision: "fecha_emision",
  sexo: "sexo",
  tramiteNumero: "tramite_numero",
  ejemplar: "ejemplar",
};

export function dniPatchToColumns(patch = {}) {
  const columns = {};
  for (const [key, column] of Object.entries(DNI_COLUMN_MAP)) {
    if (patch[key] !== undefined) columns[column] = patch[key] == null ? "" : String(patch[key]);
  }
  return columns;
}

export async function upsertDni(userId, patch = {}, extraColumns = {}) {
  const sb = getSupabase();
  const now = new Date().toISOString();
  const row = {
    user_id: userId,
    ...dniPatchToColumns(patch),
    ...extraColumns,
    updated_at: now,
  };
  const { error } = await sb.from("dni").upsert(row, { onConflict: "user_id" });
  if (error) throw dbError(error, "No se pudieron guardar los datos del DNI");
}

export async function setDniAssetFlag(userId, kind, value = true) {
  const column = kind === "foto" ? "has_foto" : "has_firma";
  const sb = getSupabase();
  const { error } = await sb
    .from("dni")
    .update({ [column]: value, updated_at: new Date().toISOString() })
    .eq("user_id", userId);
  if (error) throw dbError(error, "No se pudo actualizar la imagen del DNI");
}

export async function deleteUserCompletely(userId) {
  const sb = getSupabase();
  await sb.from("users").delete().eq("id", userId);
}

export async function activateFreeDni(userId) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("users")
    .update({
      is_active: true,
      activated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select("id,is_active,activated_at")
    .single();
  if (error) throw dbError(error, "No se pudo activar el documento");
  return {
    ok: true,
    isActive: data.is_active,
    activatedAt: data.activated_at,
    message: "Documento activado gratis por 24 horas",
  };
}

// ── Admin ─────────────────────────────────────────────────────────────────

export async function listAllUsers() {
  await expireOverdueActivations();
  const sb = getSupabase();
  const { data, error } = await sb.from("users").select(USER_SELECT).order("created_at", { ascending: false });
  if (error) throw dbError(error, "No se pudieron cargar los usuarios");
  return data ?? [];
}
