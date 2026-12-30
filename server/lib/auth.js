import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { getAuthAccount } from "./users.js";
import { HttpError } from "./http.js";

export function signSessionToken(account) {
  return jwt.sign(
    {
      sub: account.id,
      email: account.email,
      isAdmin: Boolean(account.is_admin),
    },
    config.sessionSecret,
    { expiresIn: "30d" },
  );
}

export function setSessionCookie(res, token) {
  res.cookie(config.sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    maxAge: config.sessionMaxAgeMs,
    path: "/",
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.sessionCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    path: "/",
  });
}

/**
 * Middleware: si hay cookie de sesión válida, carga la cuenta desde Supabase
 * en `req.account = { id, email, isAdmin }`.
 */
export async function attachAccount(req, _res, next) {
  req.account = null;
  const token = req.cookies?.[config.sessionCookie];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.sessionSecret);
    if (!payload?.sub) return next();
    const row = await getAuthAccount(payload.sub);
    if (row) {
      req.account = { id: row.id, email: row.email, isAdmin: Boolean(row.is_admin) };
    }
  } catch (error) {
    // Token inválido/expirado o base de datos no disponible: sigue como anónimo.
    if (!(error instanceof HttpError)) {
      // jsonwebtoken lanza JsonWebTokenError / TokenExpiredError
      if (error?.name?.startsWith("JsonWebToken") || error?.name === "TokenExpiredError") {
        return next();
      }
    }
    console.error("[auth] No se pudo validar la sesión:", error?.message || error);
  }
  return next();
}

export function requireAuth(req, _res, next) {
  if (!req.account) return next(new HttpError(401, "No autenticado"));
  return next();
}

export function requireSelf(req, _res, next) {
  if (!req.account) return next(new HttpError(401, "No autenticado"));
  const targetId = req.params.id || req.body?.userId;
  if (!targetId || String(targetId) !== String(req.account.id)) {
    // 401 (y no 403) para que el cliente cierre la sesión si quedó desincronizada.
    return next(new HttpError(401, "Sesión inválida"));
  }
  return next();
}

export function requireAdmin(req, _res, next) {
  if (!req.account) return next(new HttpError(401, "No autenticado"));
  if (!req.account.isAdmin) return next(new HttpError(403, "Esta cuenta no tiene permisos de administrador"));
  return next();
}
