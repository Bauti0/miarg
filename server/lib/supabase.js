import { createClient } from "@supabase/supabase-js";
import { config, isSupabaseConfigured } from "../config.js";
import { HttpError } from "./http.js";

let client = null;

export function getSupabase() {
  if (!isSupabaseConfigured()) {
    throw new HttpError(
      503,
      "Supabase no está configurado. Copiá .env.example a .env.local y completá SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  if (!client) {
    client = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

export function assertSupabase() {
  if (!isSupabaseConfigured()) {
    throw new HttpError(
      503,
      "Supabase no está configurado. Copiá .env.example a .env.local y completá SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
}
