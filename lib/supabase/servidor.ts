import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseConfigurado } from "./config";

/** Cliente con la sesión del usuario (cookies de Next). Respeta RLS: solo ve lo suyo. */
export async function clienteServidor(): Promise<SupabaseClient> {
  const almacen = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) almacen.set(name, value, options);
        } catch {
          // Desde un Server Component no se pueden escribir cookies; proxy.ts refresca la sesión.
        }
      },
    },
  });
}

/** Usuario con sesión iniciada por correo, o null (modo demo o sin Supabase). Una vez por request. */
export const usuarioActual = cache(async (): Promise<{ id: string; email: string } | null> => {
  if (!supabaseConfigurado()) return null;
  try {
    const { data } = await (await clienteServidor()).auth.getUser();
    return data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
  } catch {
    return null;
  }
});
