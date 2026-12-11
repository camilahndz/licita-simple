// Qué avisar por Telegram y con qué texto. Funciones puras: no leen base de datos
// ni envían nada, así se pueden probar solas. Los mensajes van en texto plano
// (sin Markdown) para que un nombre con caracteres raros no rompa el envío.

import { NOMBRE_ETIQUETA, ordenarPorConveniencia } from "./analisis";
import { estadoDocumento } from "./estado-documento";
import { clpCorto } from "./formato";
import type { Analisis } from "./tipos";

export type TipoAvisoDoc = "doc_30" | "doc_vencido";

/** Compras todavía abiertas que este usuario no ha recibido, de cualquier etiqueta, las más convenientes primero. */
export function comprasParaAvisar(analisis: Analisis[], yaAvisadas: Set<string>): Analisis[] {
  return ordenarPorConveniencia(analisis.filter((a) => a.diasAlCierre >= 0 && !yaAvisadas.has(a.compra.codigo)));
}

/**
 * Compras ya avisadas como nuevas que cierran en 2 días y que no se han recordado.
 * A 2 días ninguna compra es "Muy buena" (la regla pide 3 días o más), así que basta con
 * dejar fuera las "Con calma": recordarlas sería ruido.
 */
export function comprasParaRecordar(analisis: Analisis[], yaAvisadas: Set<string>, yaRecordadas: Set<string>): Analisis[] {
  return analisis.filter(
    (a) => a.diasAlCierre === 2 && a.etiqueta !== "con_calma" && yaAvisadas.has(a.compra.codigo) && !yaRecordadas.has(a.compra.codigo),
  );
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
    `Nueva compra en ${c.comuna}: ${NOMBRE_ETIQUETA[a.etiqueta]}`,
    a.porQue.trim(),
    `${c.nombre} (${c.organismo})`,
    textoMonto(c.montoEstimado),
    textoCierre(a.diasAlCierre),
    `Ver la compra: ${enlaceCompra(c.codigo, appUrl)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Un solo mensaje cuando en una búsqueda aparecen muchas compras nuevas. */
export function mensajeResumen(top: Analisis[], total: number, appUrl: string): string {
  const lineas = top.map(
    (a, i) => `${i + 1}. ${NOMBRE_ETIQUETA[a.etiqueta]} en ${a.compra.comuna}: ${a.compra.nombre}\n${enlaceCompra(a.compra.codigo, appUrl)}`,
  );
  const resto = total - top.length;
  return [
    `Encontramos ${plural(total, "compra nueva", "compras nuevas")} para tu negocio. Estas son las que más te convienen:`,
    ...lineas,
    resto > 0 ? `Y ${resto} más en la app: ${appUrl}/hoy` : `Verlas todas en la app: ${appUrl}/hoy`,
  ].join("\n\n");
}

/** Mensaje de prueba: la compra real más conveniente de hoy, con el formato de un aviso. */
export function mensajePrueba(a: Analisis | null, appUrl: string): string {
  if (!a) {
    return [
      "Mensaje de prueba de Licita Simple.",
      "Hoy no hay compras abiertas de tu rubro en tus comunas.",
      "Buscamos de nuevo cada 6 horas y, cuando aparezca una, te llega un aviso como este.",
      `Mientras tanto, revisa la app: ${appUrl}/hoy`,
    ].join("\n");
  }
  return `Mensaje de prueba: así te llega un aviso real.\n\n${mensajeNuevaCompra(a, appUrl)}`;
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
