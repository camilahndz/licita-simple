import "server-only";
import type { Compra } from "./tipos";

/**
 * Adaptador de Compra Ágil — PENDIENTE.
 *
 * Nota: la API de Compra Ágil de ChileCompra está en beta. Cuando esté disponible,
 * este archivo debe:
 *   1. Consultar las cotizaciones abiertas (plazo típico: 1 día hábil).
 *   2. Pasarlas por la misma cola secuencial y caché de lib/mercadopublico.ts.
 *   3. Convertirlas al tipo `Compra` (con tipo = "AG") para reutilizar el cruce y la conveniencia.
 *
 * Mientras tanto devuelve una lista vacía para que el resto de la app funcione igual.
 */
export async function comprasAgilesAbiertas(): Promise<Compra[]> {
  return [];
}

export const COMPRA_AGIL_DISPONIBLE = false;
