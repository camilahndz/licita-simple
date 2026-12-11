"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Cliente para el navegador (solo clave pública). */
export function clienteNavegador() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
