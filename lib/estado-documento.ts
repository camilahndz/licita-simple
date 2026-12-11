// Regla única del semáforo de documentos (H3 del anteproyecto):
// amarillo si vence en 30 días o menos, rojo si ya venció, gris si falta la fecha.

export type EstadoDoc = "vigente" | "por_vencer" | "vencido" | "sin_fecha";

export const POR_VENCER_DIAS = 30;

export function estadoDocumento(diasRestantes: number | null): EstadoDoc {
  if (diasRestantes === null) return "sin_fecha";
  if (diasRestantes < 0) return "vencido";
  if (diasRestantes <= POR_VENCER_DIAS) return "por_vencer";
  return "vigente";
}

/** Con un documento vencido no se puede cotizar. Uno sin fecha no bloquea. */
export function cotizacionBloqueada(docs: { diasRestantes: number | null }[]): boolean {
  return docs.some((d) => estadoDocumento(d.diasRestantes) === "vencido");
}
