import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(serverDir, "..");

// Mismo esquema de carga que Next: .env.local tiene prioridad sobre .env,
// y las variables ya presentes en el entorno no se pisan.
dotenv.config({ path: path.join(rootDir, ".env.local"), quiet: true });
dotenv.config({ path: path.join(rootDir, ".env"), quiet: true });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const adminEmails = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const config = {
  port: toInt(process.env.PORT, 4000),
  appUrl: (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, ""),
  isProduction: process.env.NODE_ENV === "production",

  supabaseUrl: (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, ""),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim(),
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET || "dni-assets",
  storageSignedUrlTtlSec: toInt(process.env.STORAGE_SIGNED_URL_TTL_SEC, 300),

  sessionSecret: process.env.SESSION_SECRET || "dev-only-insecure-secret-change-me",
  sessionCookie: "miarg_session",
  sessionMaxAgeMs: 30 * 24 * 60 * 60 * 1000,
  cookieSecure:
    process.env.COOKIE_SECURE === "true" ||
    (process.env.COOKIE_SECURE !== "false" && process.env.NODE_ENV === "production"),

  adminEmails,

  mercadoPagoToken: (process.env.MP_ACCESS_TOKEN || "").trim(),
  mercadoPagoWebhookSecret: (process.env.MP_WEBHOOK_SECRET || "").trim(),
  mercadoPagoUseSandbox: process.env.MP_USE_SANDBOX === "true",

  // BGNinja: API gratuita de quita de fondo, sin clave (10 imágenes/día por IP).
  // https://bgninja.com/api.html — devuelve PNG con transparencia.
  bgRemovalApiUrl: (process.env.BGNINJA_API_URL || "https://bgninja.com/api/remove").trim(),
  bgRemovalSrc:
    (process.env.BGNINJA_SRC || "mi-argentina").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 32) || "mi-argentina",

  packs: {
    "1": { id: "1", quantity: 1, price: toInt(process.env.PACK_PRICE_1, 3000) },
    "5": { id: "5", quantity: 5, price: toInt(process.env.PACK_PRICE_5, 12000) },
  },
  currency: process.env.PACK_CURRENCY || "ARS",
};

export function isSupabaseConfigured() {
  return Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);
}

export function isMercadoPagoConfigured() {
  return Boolean(config.mercadoPagoToken);
}
