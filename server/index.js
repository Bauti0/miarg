import express from "express";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config, isSupabaseConfigured } from "./config.js";
import { attachAccount } from "./lib/auth.js";
import { HttpError } from "./lib/http.js";
import { authRouter } from "./routes/auth.js";
import { userRouter } from "./routes/user.js";
import { adminRouter } from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const app = express();
app.disable("x-powered-by");

app.use(cookieParser());
app.use(express.json({ limit: "30mb" }));

// Servir archivos estáticos de Next.js (carpeta out/)
app.use(express.static(path.join(rootDir, "out")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "mi-argentina-api",
    supabaseConfigured: isSupabaseConfigured(),
  });
});

app.use("/api", attachAccount);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api", userRouter);

// Fallback: cualquier ruta que no sea /api/* devuelve el HTML de Next.js
app.use((req, res, next) => {
  if (req.originalUrl.startsWith("/api")) return next();
  res.sendFile(path.join(rootDir, "out", "index.html"));
});

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint no encontrado" });
});

app.use((err, _req, res, _next) => {
  if (res.headersSent) return;
  if (err instanceof HttpError) {
    const payload = { error: err.message };
    if (err.details && typeof err.details === "object") {
      if (typeof err.details.detail === "string") payload.detail = err.details.detail;
      if (typeof err.details.reason === "string") payload.reason = err.details.reason;
    }
    res.status(err.status).json(payload);
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ error: "El cuerpo de la solicitud es demasiado grande" });
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "JSON inválido" });
    return;
  }
  console.error("[api] Error no controlado:", err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(config.port, () => {
  console.log(`[api] Servidor Node escuchando en http://127.0.0.1:${config.port}`);
  console.log(`[api] Sirviendo frontend estático desde ${rootDir}/out`);
  if (!isSupabaseConfigured()) {
    console.warn("[api] ⚠ Supabase no configurado: copiá .env.local y ejecutá supabase/schema.sql.");
  }
  if (config.sessionSecret.startsWith("dev-only")) {
    console.warn("[api] ⚠ SESSION_SECRET no configurado: usando un secreto de desarrollo.");
  }
});
