import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(rootDir, ".env.local"), quiet: true });
dotenv.config({ path: path.join(rootDir, ".env"), quiet: true });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error("❌ Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}

const migrationSQL = `
alter table public.dni 
add column if not exists foto_base64 text,
add column if not exists firma_base64 text;
`;

async function runMigration() {
  console.log("🔄 Ejecutando migración: agregar columnas foto_base64 y firma_base64...");
  
  // Usar el endpoint RPC de PostgREST para ejecutar SQL raw
  // Requiere que la función exec_sql exista o usar el endpoint de query directa
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supabaseServiceRoleKey}`,
        "apikey": supabaseServiceRoleKey,
      },
      body: JSON.stringify({ sql: migrationSQL }),
    });
    
    if (response.ok) {
      console.log("✅ Migración ejecutada correctamente via RPC");
    } else {
      const errorText = await response.text();
      console.log("⚠️  RPC exec_sql no disponible:", errorText);
      throw new Error("RPC no disponible");
    }
  } catch {
    // Intentar con el endpoint de query SQL directa (si está habilitado)
    console.log("🔄 Intentando endpoint de query SQL directa...");
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/sql",
          "Authorization": `Bearer ${supabaseServiceRoleKey}`,
          "apikey": supabaseServiceRoleKey,
          "Prefer": "params=single-object",
        },
        body: migrationSQL,
      });
      
      if (response.ok) {
        console.log("✅ Migración ejecutada correctamente via SQL endpoint");
      } else {
        const errorText = await response.text();
        console.log("❌ SQL endpoint falló:", errorText);
        throw new Error("SQL endpoint no disponible");
      }
    } catch {
      console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  NO SE PUDO EJECUTAR AUTOMÁTICAMENTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ejecuta este SQL manualmente en Supabase Dashboard:
→ SQL Editor → New query → Pegar → Run

${migrationSQL.trim()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      `);
    }
  }
  
  // Verificar que las columnas existen consultando la tabla
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/dni?select=foto_base64,firma_base64&limit=1`, {
      headers: {
        "Authorization": `Bearer ${supabaseServiceRoleKey}`,
        "apikey": supabaseServiceRoleKey,
      },
    });
    
    if (response.ok) {
      console.log("✅ Columnas foto_base64 y firma_base64 disponibles");
    } else {
      const errorText = await response.text();
      console.log("❌ Error verificando columnas:", errorText);
    }
  } catch (e) {
    console.log("❌ Error verificando:", e.message);
  }
}

runMigration().catch(console.error);