import "server-only";
import { cookies } from "next/headers";
import { esRubro, RUBROS, TODAS_LAS_COMUNAS, type Rubro, type RubroId } from "./rubros";

// Sesión y perfil de la demo. No hay contraseñas: es un prototipo.
// "sesion" = entró a la demo; "perfil" = negocio, rubro y comunas elegidos en "Empezar".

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
  return (await cookies()).get(COOKIE_SESION)?.value === "demo";
}

/** Perfil guardado, o null si todavía no pasa por "Empezar". */
export async function perfilGuardado() {
  return leerPerfil((await cookies()).get(COOKIE_PERFIL)?.value);
}

/** Perfil para mostrar: el guardado o el de ejemplo (ferretería). */
export async function perfilActual(): Promise<Perfil & { datosRubro: Rubro }> {
  const p = (await perfilGuardado()) ?? perfilPorDefecto();
  return { ...p, datosRubro: RUBROS[p.rubro] };
}
