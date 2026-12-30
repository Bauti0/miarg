import { Router } from "express";
import { requireAdmin } from "../lib/auth.js";
import { parseUuid } from "../lib/http.js";
import { getSupabase } from "../lib/supabase.js";
import { getUserById, listAllUsers, mapUser } from "../lib/users.js";

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get("/auth", (_req, res) => {
  res.json({ ok: true, isAdmin: true });
});

adminRouter.get("/users", async (_req, res) => {
  const rows = await listAllUsers();
  res.json({ users: rows.map(mapUser) });
});

adminRouter.get("/users/:id", async (req, res) => {
  const id = parseUuid(req.params.id);
  if (!id) throw new HttpError(404, "Usuario no encontrado");
  const row = await getUserById(id);
  if (!row) throw new HttpError(404, "Usuario no encontrado");
  res.json({ user: mapUser(row) });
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

  throw new HttpError(400, "Indicá isActive");
});
