import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Papa from "papaparse";
import { diasHasta, fechaLocalEnDias } from "./fechas";
import { mapearDetalle, type DetalleApi } from "./mapeo";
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

const POR_VENCER_DIAS = 15;

export async function cargarDocumentos(): Promise<{ proveedor: { razon_social: string; rut: string }; documentos: Documento[] }> {
  const j = await leerJson<{
    proveedor: { razon_social: string; rut: string };
    documentos: (Omit<Documento, "vence" | "diasRestantes" | "estado"> & { vence_en_dias: number })[];
  }>("documentos_demo.json");
  const documentos = j.documentos.map(({ vence_en_dias, ...d }) => {
    const vence = fechaLocalEnDias(vence_en_dias, "23:59");
    const diasRestantes = diasHasta(vence);
    const estado: Documento["estado"] = diasRestantes < 0 ? "vencido" : diasRestantes <= POR_VENCER_DIAS ? "por_vencer" : "vigente";
    return { ...d, vence, diasRestantes, estado };
  });
  return { proveedor: j.proveedor, documentos };
}

export function resumenHabilidad(documentos: Documento[]) {
  const vencidos = documentos.filter((d) => d.estado === "vencido");
  const porVencer = documentos.filter((d) => d.estado === "por_vencer");
  return { habil: vencidos.length === 0, vencidos, porVencer };
}
