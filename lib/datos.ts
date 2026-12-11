import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Papa from "papaparse";
import { estadoDocumento } from "./estado-documento";
import { diasHasta, fechaLocalEnDias } from "./fechas";
import { mapearDetalle, type DetalleApi } from "./mapeo";
import { clienteServidor, usuarioActual } from "./supabase/servidor";
import { RUBROS, type Rubro } from "./rubros";
import type { Compra, Documento, PrecioReferencia, Producto } from "./tipos";

const DATA = path.join(process.cwd(), "data");

async function leerJson<T>(archivo: string): Promise<T> {
  return JSON.parse(await readFile(path.join(DATA, archivo), "utf8")) as T;
}

export async function cargarListaPrecios(rubro: Rubro = RUBROS.ferreteria): Promise<Producto[]> {
  const csv = await readFile(path.join(DATA, rubro.archivos.lista), "utf8");
  const { data } = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
  return data.map((f) => ({
    sku: f.sku,
    nombre: f.nombre,
    codigo_onu: String(f.codigo_onu).trim(),
    unidad: f.unidad,
    precio_neto: Number(f.precio_neto),
    stock: Number(f.stock),
  }));
}

export async function cargarPreciosReferencia(rubro: Rubro = RUBROS.ferreteria): Promise<Record<string, PrecioReferencia>> {
  const j = await leerJson<{ precios: Record<string, PrecioReferencia> }>(rubro.archivos.referencias);
  return j.precios;
}

type DemoDetalle = DetalleApi & { cierra_en_dias: number; publicada_hace_dias: number; frase?: string };

export async function cargarComprasDemo(rubro: Rubro = RUBROS.ferreteria): Promise<Compra[]> {
  const j = await leerJson<{ Listado: DemoDetalle[] }>(rubro.archivos.compras);
  return j.Listado.map((d) =>
    mapearDetalle(d, "demo", {
      fechaCierre: fechaLocalEnDias(d.cierra_en_dias, d.cierra_en_dias === 0 ? "18:00" : "15:00"),
      fechaPublicacion: fechaLocalEnDias(-d.publicada_hace_dias, "09:00"),
      frase: d.frase ?? null,
    }),
  );
}

/** Lo fijo de cada documento (qué es y dónde se renueva), sin fechas. */
export type DocCatalogo = Omit<Documento, "vence" | "diasRestantes" | "estado">;

type DocDemo = DocCatalogo & { vence_en_dias: number };
type ArchivoDocumentos = { proveedor: { razon_social: string; rut: string }; documentos: DocDemo[] };

/** Catálogo de documentos (los mismos id que la tabla "documentos" de Supabase). */
export async function catalogoDocumentos(): Promise<DocCatalogo[]> {
  const j = await leerJson<ArchivoDocumentos>("documentos_demo.json");
  return j.documentos.map(({ vence_en_dias: _, ...d }) => d);
}

/** Junta el catálogo con las fechas que cargó el usuario. Sin fecha → "sin_fecha". Función pura. */
export function combinarDocumentos(
  catalogo: DocCatalogo[],
  fechas: { doc_id: string; vence: string | null }[],
  hoy: Date = new Date(),
): Documento[] {
  const porId = new Map(fechas.map((f) => [f.doc_id, f.vence]));
  return catalogo.map((d) => {
    const fecha = porId.get(d.id) || null;
    const vence = fecha ? `${fecha.slice(0, 10)}T23:59:00` : null;
    const diasRestantes = vence ? diasHasta(vence, hoy) : null;
    return { ...d, vence, diasRestantes, estado: estadoDocumento(diasRestantes) };
  });
}

/** Valida lo que manda la pantalla al guardar una fecha. null si algo no cuadra. */
export function leerFechaDocumento(cuerpo: unknown, idsValidos: string[]): { doc_id: string; vence: string | null } | null {
  if (!cuerpo || typeof cuerpo !== "object") return null;
  const { doc_id, vence } = cuerpo as { doc_id?: unknown; vence?: unknown };
  if (typeof doc_id !== "string" || !idsValidos.includes(doc_id)) return null;
  if (vence === null) return { doc_id, vence: null };
  if (typeof vence !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(vence)) return null;
  const [y, m, d] = vence.split("-").map(Number);
  if (y < 2000 || y > 2100) return null; // año a medio escribir (0002, 0202) o absurdo
  const f = new Date(Date.UTC(y, m - 1, d));
  if (f.getUTCFullYear() !== y || f.getUTCMonth() !== m - 1 || f.getUTCDate() !== d) return null; // 31 de febrero, etc.
  return { doc_id, vence };
}

/**
 * Documentos para mostrar. Con cuenta: las fechas guardadas por el usuario en Supabase.
 * Sin cuenta (demo): fechas de ejemplo calculadas desde hoy.
 */
export async function cargarDocumentos(): Promise<{
  proveedor: { razon_social: string; rut: string };
  documentos: Documento[];
  conCuenta: boolean;
}> {
  const j = await leerJson<ArchivoDocumentos>("documentos_demo.json");
  const usuario = await usuarioActual();
  if (usuario) {
    const { data } = await (await clienteServidor()).from("documentos").select("doc_id, vence").eq("user_id", usuario.id);
    const catalogo = j.documentos.map(({ vence_en_dias: _, ...d }) => d);
    return { proveedor: j.proveedor, documentos: combinarDocumentos(catalogo, data ?? []), conCuenta: true };
  }
  const documentos = j.documentos.map(({ vence_en_dias, ...d }) => {
    const vence = fechaLocalEnDias(vence_en_dias, "23:59");
    const diasRestantes = diasHasta(vence);
    return { ...d, vence, diasRestantes, estado: estadoDocumento(diasRestantes) };
  });
  return { proveedor: j.proveedor, documentos, conCuenta: false };
}

export function resumenHabilidad(documentos: Documento[]) {
  const vencidos = documentos.filter((d) => d.estado === "vencido");
  const porVencer = documentos.filter((d) => d.estado === "por_vencer");
  const sinFecha = documentos.filter((d) => d.estado === "sin_fecha");
  return { habil: vencidos.length === 0, vencidos, porVencer, sinFecha };
}
