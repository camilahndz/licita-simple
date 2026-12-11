import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Cliente con permiso total (salta RLS). Solo para el cron y el webhook de Telegram. */
export function clienteAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
}
