// Qué avisar por Telegram y con qué texto. Funciones puras: no leen base de datos
// ni envían nada, así se pueden probar solas. Los mensajes van en texto plano
// (sin Markdown) para que un nombre con caracteres raros no rompa el envío.

import { NOMBRE_ETIQUETA } from "./analisis";
import { estadoDocumento } from "./estado-documento";
import { clpCorto } from "./formato";
import type { Analisis } from "./tipos";

export type TipoAvisoDoc = "doc_30" | "doc_vencido";

/** Compras "Muy buena" todavía abiertas que este usuario no ha recibido. */
export function comprasParaAvisar(analisis: Analisis[], yaAvisadas: Set<string>): Analisis[] {
  return analisis.filter((a) => a.etiqueta === "muy_buena" && a.diasAlCierre >= 0 && !yaAvisadas.has(a.compra.codigo));
}

/** Compras "Muy buena" que cierran en 2 días y que no se han recordado. */
export function comprasParaRecordar(analisis: Analisis[], yaRecordadas: Set<string>): Analisis[] {
  return analisis.filter((a) => a.etiqueta === "muy_buena" && a.diasAlCierre === 2 && !yaRecordadas.has(a.compra.codigo));
}

/** Documentos que necesitan aviso. La clave del set es "id:tipo". Sin fecha, no se avisa. */
export function documentosParaAvisar(
  docs: { id: string; diasRestantes: number | null }[],
  yaAvisados: Set<string>,
): { id: string; tipo: TipoAvisoDoc }[] {
  const salida: { id: string; tipo: TipoAvisoDoc }[] = [];
  for (const d of docs) {
    const estado = estadoDocumento(d.diasRestantes);
    const tipo: TipoAvisoDoc | null = estado === "vencido" ? "doc_vencido" : estado === "por_vencer" ? "doc_30" : null;
    if (tipo && !yaAvisados.has(`${d.id}:${tipo}`)) salida.push({ id: d.id, tipo });
  }
  return salida;
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function textoCierre(dias: number) {
  return dias <= 0 ? "Cierra hoy" : `Cierra en ${plural(dias, "día", "días")}`;
}

function textoMonto(monto: number | null) {
  return monto && monto > 0 ? `Monto estimado: ${clpCorto(monto)}` : "Monto estimado: no informado";
}

const enlaceCompra = (codigo: string, appUrl: string) => `${appUrl}/compra/${encodeURIComponent(codigo)}`;

export function mensajeNuevaCompra(a: Analisis, appUrl: string): string {
  const c = a.compra;
  return [
    `Compra ${NOMBRE_ETIQUETA[a.etiqueta]} en ${c.comuna}`,
    `${c.nombre} (${c.organismo})`,
    textoMonto(c.montoEstimado),
    textoCierre(a.diasAlCierre),
    `Ver la compra: ${enlaceCompra(c.codigo, appUrl)}`,
  ].join("\n");
}

export function mensajeRecordatorio(a: Analisis, appUrl: string): string {
  const c = a.compra;
  return [
    `Recordatorio: ${textoCierre(a.diasAlCierre).toLowerCase()} una compra que te conviene en ${c.comuna}`,
    `${c.nombre} (${c.organismo})`,
    textoMonto(c.montoEstimado),
    `Ver la compra: ${enlaceCompra(c.codigo, appUrl)}`,
  ].join("\n");
}

export function mensajeDocumento(nombre: string, tipo: TipoAvisoDoc, dias: number, appUrl: string): string {
  const enlace = `Actualiza la fecha aquí: ${appUrl}/documentos`;
  if (tipo === "doc_vencido") {
    return [
      `Tu ${nombre} venció hace ${plural(-dias, "día", "días")}.`,
      "Con un documento vencido no puedes cotizar. Renuévalo cuanto antes.",
      enlace,
    ].join("\n");
  }
  const cuando = dias <= 0 ? "vence hoy" : `vence en ${plural(dias, "día", "días")}`;
  return [`Tu ${nombre} ${cuando}.`, "Renuévalo antes para seguir cotizando sin problemas.", enlace].join("\n");
}
