import { Router } from "express";
import { requireAdmin } from "../lib/auth.js";
import { cleanString, HttpError, parseUuid } from "../lib/http.js";
import { getSupabase } from "../lib/supabase.js";
import {
  applyTokenDelta,
  getAdminOverview,
  getUserById,
  listAllUsers,
  listOrdersForAdmin,
  listOrdersForUser,
  mapUser,
} from "../lib/users.js";

export const adminRouter = Router();

adminRouter.use(requireAdmin);

const ORDER_STATUSES = new Set([
  "all",
  "pending",
  "paid",
  "approved",
  "failed",
  "checkout_closed",
  "partial_refund_review",
  "refunded",
  "charged_back",
  "manual_review",
]);

adminRouter.get("/auth", (_req, res) => {
  res.json({ ok: true, isAdmin: true });
});

adminRouter.get("/users", async (_req, res) => {
  const rows = await listAllUsers();
  res.json({ users: rows.map(mapUser) });
});

adminRouter.get("/overview", async (_req, res) => {
  res.json(await getAdminOverview());
});

adminRouter.get("/users/:id", async (req, res) => {
  const id = parseUuid(req.params.id);
  if (!id) throw new HttpError(404, "Usuario no encontrado");
  const row = await getUserById(id);
  if (!row) throw new HttpError(404, "Usuario no encontrado");
  const orders = await listOrdersForUser(id);
  res.json({ user: mapUser(row), orders });
});

adminRouter.get("/orders", async (req, res) => {
  const status = cleanString(String(req.query.status ?? "all"), { max: 40 }) || "all";
  if (!ORDER_STATUSES.has(status)) throw new HttpError(400, "Estado de orden inválido");
  const pageRaw = Number.parseInt(String(req.query.page ?? "1"), 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const from = cleanString(String(req.query.from ?? ""), { max: 10 });
  const to = cleanString(String(req.query.to ?? ""), { max: 10 });
  for (const [label, value] of [
    ["desde", from],
    ["hasta", to],
  ]) {
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new HttpError(400, `La fecha ${label} es inválida`);
    }
  }
  if (from && to && from > to) throw new HttpError(400, "La fecha desde no puede ser mayor que la fecha hasta");
  const result = await listOrdersForAdmin({ status, page, from, to });
  res.json(result);
});

adminRouter.post("/activate", async (req, res) => {
  const body = req.body ?? {};
  const userId = parseUuid(String(body.userId ?? ""));
  if (!userId) throw new HttpError(400, "Usuario inválido");
  const current = await getUserById(userId);
  if (!current) throw new HttpError(404, "Usuario no encontrado");

  if (typeof body.isActive === "boolean") {
    const nowIso = new Date().toISOString();
    const activatedAt = body.isActive ? (current.is_active ? current.activated_at : nowIso) : null;
    const sb = getSupabase();
    const { error } = await sb
      .from("users")
      .update({ is_active: body.isActive, activated_at: activatedAt, updated_at: nowIso })
      .eq("id", userId);
    if (error) {
      console.error("[admin] activate error:", error);
      throw new HttpError(500, "No se pudo actualizar el estado del usuario");
    }
    const updated = await getUserById(userId);
    return res.json({ success: true, user: mapUser(updated) });
  }

  if (body.addTokens !== undefined) {
    const delta = Number(body.addTokens);
    if (!Number.isInteger(delta) || delta === 0) {
      throw new HttpError(400, "La cantidad de tokens debe ser un número entero distinto de cero");
    }
    if (Math.abs(delta) > 100000) throw new HttpError(400, "La cantidad de tokens es demasiado grande");
    const debtBefore = Number(current.token_debt ?? 0);
    const balances = await applyTokenDelta(userId, delta);
    const updated = await getUserById(userId);
    const appliedToDebt = delta > 0 ? Math.min(delta, debtBefore) : 0;
    return res.json({
      success: true,
      user: mapUser(updated),
      appliedToDebt,
      tokens: balances.tokens,
      tokenDebt: balances.tokenDebt,
    });
  }

  throw new HttpError(400, "Indicá isActive o addTokens");
});
