import { getSupabase } from "./supabase.js";
import { HttpError } from "./http.js";

export const DAY_MS = 86_400_000;

const USER_SELECT = "id,email,is_admin,is_active,activated_at,tokens,token_debt,created_at,dni(*)";
const USER_SELECT_WITH_PASSWORD = `${USER_SELECT},password_hash`;
const ORDER_SELECT = "*, user:users(id,email,dni(nombre,apellido,dniNumero))";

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
    tokens: Number(row.tokens ?? 0),
    tokenDebt: Number(row.token_debt ?? 0),
    createdAt: row.created_at ?? null,
    expiresAt: row.activated_at ? new Date(new Date(row.activated_at).getTime() + DAY_MS).toISOString() : null,
    dni: mapDni(row.dni),
  };
}

export function mapOrder(row) {
  if (!row) return null;
  const order = {
    id: row.id,
    amount: Number(row.amount ?? 0),
    currency: row.currency ?? "ARS",
    status: row.status ?? "pending",
    quantity: Number(row.quantity ?? 0),
    packId: row.pack_id ?? null,
    createdAt: row.created_at ?? null,
    mpStatus: row.mp_status ?? null,
  };
  const rawUser = first(row.user);
  if (rawUser) {
    const rawDni = first(rawUser.dni);
    order.user = {
      id: rawUser.id,
      email: rawUser.email,
      dni: rawDni
        ? {
            nombre: rawDni.nombre ?? "",
            apellido: rawDni.apellido ?? "",
            dniNumero: rawDni.dni_numero ?? "",
          }
        : null,
    };
  }
  return order;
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

// ── Tokens ────────────────────────────────────────────────────────────────

export async function applyTokenDelta(userId, delta) {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("apply_token_delta", { p_user_id: userId, p_delta: delta });
  if (error) {
    console.error("[rpc] apply_token_delta:", error);
    throw new HttpError(500, "No se pudo actualizar el saldo de tokens");
  }
  const row = Array.isArray(data) ? data[0] : data;
  return { tokens: Number(row?.tokens ?? 0), tokenDebt: Number(row?.token_debt ?? 0) };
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

export async function rpcActivateToken(userId) {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("activate_token", { p_user_id: userId });
  if (error) {
    console.error("[rpc] activate_token:", error);
    throw new HttpError(500, "No se pudo activar el token");
  }
  return data;
}

export async function rpcDeactivateToken(userId, activatedAt) {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("deactivate_token", {
    p_user_id: userId,
    p_activated_at: activatedAt,
  });
  if (error) {
    console.error("[rpc] deactivate_token:", error);
    throw new HttpError(500, "No se pudo guardar el vencimiento del token");
  }
  return data;
}

// ── Órdenes ───────────────────────────────────────────────────────────────

export async function getOrderRow(orderId) {
  const sb = getSupabase();
  const { data, error } = await sb.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (error) throw dbError(error, "No se pudo consultar la orden");
  return data ?? null;
}

export async function getOrderWithUser(orderId) {
  const sb = getSupabase();
  const { data, error } = await sb.from("orders").select(ORDER_SELECT).eq("id", orderId).maybeSingle();
  if (error) throw dbError(error, "No se pudo consultar la orden");
  return data ?? null;
}

export async function listOrdersForUser(userId, { limit = 50 } = {}) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw dbError(error, "No se pudieron cargar las órdenes del usuario");
  return (data ?? []).map(mapOrder);
}

export async function rpcCreditOrder({ orderId, paymentId, mpStatus, status = "paid" }) {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("credit_order", {
    p_order_id: orderId,
    p_payment_id: paymentId ? String(paymentId) : null,
    p_mp_status: mpStatus ?? null,
    p_status: status,
  });
  if (error) {
    console.error("[rpc] credit_order:", error);
    throw new HttpError(500, "No se pudo acreditar el pago");
  }
  return data;
}

export async function rpcReverseOrder({ orderId, paymentId, mpStatus, status }) {
  const sb = getSupabase();
  const { data, error } = await sb.rpc("reverse_order", {
    p_order_id: orderId,
    p_payment_id: paymentId ? String(paymentId) : null,
    p_mp_status: mpStatus ?? null,
    p_status: status,
  });
  if (error) {
    console.error("[rpc] reverse_order:", error);
    throw new HttpError(500, "No se pudo revertir el pago");
  }
  return data;
}

// ── Admin ─────────────────────────────────────────────────────────────────

export async function listAllUsers() {
  await expireOverdueActivations();
  const sb = getSupabase();
  const { data, error } = await sb.from("users").select(USER_SELECT).order("created_at", { ascending: false });
  if (error) throw dbError(error, "No se pudieron cargar los usuarios");
  return data ?? [];
}

export async function getAdminOverview() {
  await expireOverdueActivations();
  const sb = getSupabase();
  const { data, error } = await sb.from("users").select("is_active,tokens,token_debt");
  if (error) throw dbError(error, "No se pudo calcular el resumen");
  const overview = { total: 0, active: 0, withoutTokens: 0, tokens: 0, tokenDebt: 0 };
  for (const row of data ?? []) {
    overview.total += 1;
    if (row.is_active) overview.active += 1;
    if (Number(row.tokens ?? 0) <= 0) overview.withoutTokens += 1;
    overview.tokens += Number(row.tokens ?? 0);
    overview.tokenDebt += Number(row.token_debt ?? 0);
  }
  return overview;
}

export async function listOrdersForAdmin({ status = "all", page = 1, from = "", to = "", pageSize = 20 }) {
  const sb = getSupabase();
  let query = sb.from("orders").select(ORDER_SELECT, { count: "exact" });
  if (status && status !== "all") query = query.eq("status", status);
  if (from) query = query.gte("created_at", `${from}T00:00:00.000Z`);
  if (to) query = query.lte("created_at", `${to}T23:59:59.999Z`);
  const safePage = Math.max(1, Number.isFinite(page) ? page : 1);
  const offset = (safePage - 1) * pageSize;
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + pageSize - 1);
  if (error) throw dbError(error, "No se pudieron cargar las órdenes");
  return {
    orders: (data ?? []).map(mapOrder),
    total: count ?? 0,
    page: safePage,
    pageSize,
  };
}
