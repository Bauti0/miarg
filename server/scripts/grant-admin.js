/**
 * Otorga (o quita) permisos de administrador a un usuario ya registrado.
 *
 * Uso:
 *   npm run admin:grant -- correo@ejemplo.com
 *   npm run admin:grant -- correo@ejemplo.com --revoke
 */
import { getSupabase } from "../lib/supabase.js";

const args = process.argv.slice(2);
const revoke = args.includes("--revoke");
const email = (args.find((arg) => !arg.startsWith("--")) || "").trim().toLowerCase();

if (!email) {
  console.error("Uso: npm run admin:grant -- correo@ejemplo.com [--revoke]");
  process.exit(1);
}

try {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("users")
    .update({ is_admin: !revoke, updated_at: new Date().toISOString() })
    .eq("email", email)
    .select("id,email,is_admin")
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    console.error(`No existe un usuario registrado con el email ${email}. Primero registrate desde la app.`);
    process.exit(1);
  }
  console.log(
    revoke
      ? `Permisos de administrador quitados a ${data.email} (${data.id}).`
      : `Ahora ${data.email} (${data.id}) es administrador.`,
  );
} catch (error) {
  console.error("Error:", error?.message || error);
  process.exit(1);
}
