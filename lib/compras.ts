import "server-only";
import { cookies } from "next/headers";
import { analizar, ordenarPorConveniencia } from "./analisis";
import { comprasAgilesAbiertas } from "./compra-agil";
import { cargarComprasDemo, cargarListaPrecios, cargarPreciosReferencia } from "./datos";
import { mapearDetalle } from "./mapeo";
import { comprasRealesGuardadas, detalle, hayTicket } from "./mercadopublico";
import { perfilActual } from "./perfil";
import { usuarioActual } from "./supabase/servidor";
import { LISTA_RUBROS, type Rubro } from "./rubros";
import type { Analisis, Compra } from "./tipos";

export type Vista = "ejemplo" | "vivo";

/**
 * Modo elegido con el selector (cookie "vista"). Sin cookie: "vivo" si entró con su cuenta
 * (ve compras reales) y "ejemplo" si no (la demo de la presentación no cambia).
 */
export async function vistaGuardada(): Promise<Vista> {
  const elegida = (await cookies()).get("vista")?.value;
  if (elegida === "vivo" || elegida === "ejemplo") return elegida;
  return (await usuarioActual().catch(() => null)) ? "vivo" : "ejemplo";
}

export interface ComprasDelDia {
  vista: Vista;
  analisis: Analisis[];
  hayTicket: boolean;
  actualizado: string | null;
  resumenBusqueda: { activasEnMunicipios: number; detallesRevisados: number; pendientes: number } | null;
  aviso: string | null;
  /** Compras del rubro que quedaron fuera por no estar en las comunas elegidas. */
  fueraDeComunas: number;
}

async function datosDelRubro(rubro: Rubro) {
  const [lista, refs] = await Promise.all([cargarListaPrecios(rubro), cargarPreciosReferencia(rubro)]);
  return (cs: Compra[]) => ordenarPorConveniencia(cs.map((c) => analizar(c, lista, refs)));
}

/** Decide qué mostrar según el perfil (rubro + comunas). Nunca lanza error: ante problemas, cae a la demo. */
export async function comprasDelDia(pedida?: string): Promise<ComprasDelDia> {
  const perfil = await perfilActual();
  const analizarTodo = await datosDelRubro(perfil.datosRubro);
  const enMisComunas = (cs: Compra[]) => cs.filter((c) => !c.comuna || perfil.comunas.includes(c.comuna));
  const ticket = hayTicket();

  let reales: Awaited<ReturnType<typeof comprasRealesGuardadas>> = { resultado: null, compras: [] };
  let aviso: string | null = null;
  try {
    reales = await comprasRealesGuardadas(perfil.datosRubro);
  } catch {
    aviso = "No pudimos leer las compras guardadas.";
  }

  // Prioridad: ?ver= en la URL, luego la cookie de la presentadora (por defecto, ejemplo).
  const vista: Vista = pedida === "vivo" || pedida === "ejemplo" ? pedida : await vistaGuardada();

  const todas = vista === "vivo" ? [...reales.compras, ...(await comprasAgilesAbiertas())] : await cargarComprasDemo(perfil.datosRubro);
  const visibles = enMisComunas(todas);
  if (vista === "vivo" && !ticket) aviso = "Falta el ticket de Mercado Público. Mientras tanto puedes ver los datos de ejemplo.";

  return {
    vista,
    analisis: analizarTodo(visibles),
    hayTicket: ticket,
    actualizado: vista === "vivo" ? (reales.resultado?.actualizado ?? null) : null,
    resumenBusqueda: vista === "vivo" ? reales.resultado : null,
    aviso,
    fueraDeComunas: todas.length - visibles.length,
  };
}

/** Una compra por código: demo (de cualquier rubro) o caché/API. Se analiza con la lista del rubro del perfil. */
export async function unaCompra(codigo: string): Promise<Analisis | null> {
  const perfil = await perfilActual();
  let compra: Compra | undefined;
  if (codigo.startsWith("DEMO-")) {
    for (const r of [perfil.datosRubro, ...LISTA_RUBROS.filter((x) => x.id !== perfil.rubro)]) {
      compra = (await cargarComprasDemo(r)).find((c) => c.codigo === codigo);
      if (compra) break;
    }
  } else {
    try {
      const d = await detalle(codigo);
      if (d) compra = mapearDetalle(d, "api");
    } catch {
      compra = undefined;
    }
  }
  if (!compra) return null;
  const [lista, refs] = await Promise.all([cargarListaPrecios(perfil.datosRubro), cargarPreciosReferencia(perfil.datosRubro)]);
  return analizar(compra, lista, refs);
}
