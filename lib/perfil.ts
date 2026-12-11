import "server-only";
import { cookies } from "next/headers";
import { esRubro, RUBROS, TODAS_LAS_COMUNAS, type Rubro, type RubroId } from "./rubros";
import { clienteServidor, usuarioActual } from "./supabase/servidor";

// Sesión y perfil. Dos caminos:
// - Con cuenta (enlace al correo de Supabase): el perfil vive en la tabla "perfiles".
// - "Probar sin cuenta": cookie "sesion=demo" y el perfil en la cookie "perfil", como siempre.

export interface Perfil {
  negocio: string;
  rubro: RubroId;
  comunas: string[];
}

export const COOKIE_SESION = "sesion";
export const COOKIE_PERFIL = "perfil";

export function perfilPorDefecto(rubro: RubroId = "ferreteria"): Perfil {
  return { negocio: RUBROS[rubro].ejemplo.negocio, rubro, comunas: [...TODAS_LAS_COMUNAS] };
}

export function leerPerfil(valor: string | undefined): Perfil | null {
  if (!valor) return null;
  try {
    const p = JSON.parse(valor);
    if (!esRubro(p?.rubro)) return null;
    const comunas = Array.isArray(p.comunas) ? p.comunas.filter((c: unknown) => typeof c === "string" && TODAS_LAS_COMUNAS.includes(c)) : [];
    const negocio = typeof p.negocio === "string" && p.negocio.trim() ? p.negocio.trim().slice(0, 60) : RUBROS[p.rubro as RubroId].ejemplo.negocio;
    return { negocio, rubro: p.rubro, comunas: comunas.length ? comunas : [...TODAS_LAS_COMUNAS] };
  } catch {
    return null;
  }
}

export async function haySesion() {
  if ((await cookies()).get(COOKIE_SESION)?.value === "demo") return true;
  return (await usuarioActual()) !== null;
}

/** Perfil guardado, o null si todavía no pasa por "Empezar". */
export async function perfilGuardado(): Promise<Perfil | null> {
  const usuario = await usuarioActual();
  if (usuario) {
    const { data } = await (await clienteServidor())
      .from("perfiles")
      .select("negocio, rubro, comunas")
      .eq("user_id", usuario.id)
      .maybeSingle();
    return data ? leerPerfil(JSON.stringify(data)) : null;
  }
  return leerPerfil((await cookies()).get(COOKIE_PERFIL)?.value);
}

/** Guarda el perfil en Supabase si hay cuenta. Devuelve false si no hay usuario o falló. */
export async function guardarPerfilUsuario(perfil: Perfil): Promise<boolean> {
  const usuario = await usuarioActual();
  if (!usuario) return false;
  const { error } = await (await clienteServidor())
    .from("perfiles")
    .upsert({ user_id: usuario.id, negocio: perfil.negocio, rubro: perfil.rubro, comunas: perfil.comunas }, { onConflict: "user_id" });
  return !error;
}

/** Perfil para mostrar: el guardado o el de ejemplo (ferretería). */
export async function perfilActual(): Promise<Perfil & { datosRubro: Rubro }> {
  const p = (await perfilGuardado()) ?? perfilPorDefecto();
  return { ...p, datosRubro: RUBROS[p.rubro] };
}
