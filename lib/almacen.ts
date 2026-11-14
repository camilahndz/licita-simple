import "server-only";
import { get, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Almacén del caché de Mercado Público.
// - En tu computador: archivos en data/cache (uno por clave).
// - En Vercel (si existe BLOB_READ_WRITE_TOKEN): TODO el caché en un solo archivo privado de Vercel Blob.
//   Un solo archivo = 1 lectura por visita y 1 escritura por búsqueda, para no gastar el cupo gratis.

const EN_NUBE = !!process.env.BLOB_READ_WRITE_TOKEN;
const ARCHIVO_NUBE = "licita/cache.json";
const CARPETA_LOCAL = process.env.VERCEL ? "/tmp/licita-cache" : path.join(process.cwd(), "data", "cache");
const VIGENCIA_MEMORIA_MS = 30_000; // cuánto tiempo reusar lo ya leído antes de volver a pedirlo

type Datos = Record<string, unknown>;
let memoria: { datos: Datos; leido: number } | null = null;
let cambios = false;

async function cargarNube(forzar = false): Promise<Datos> {
  // Con cambios sin subir (búsqueda en curso) NUNCA se vuelve a leer la nube: se perdería lo avanzado.
  if (memoria && cambios) return memoria.datos;
  if (!forzar && memoria && Date.now() - memoria.leido < VIGENCIA_MEMORIA_MS) return memoria.datos;
  let datos: Datos = {};
  try {
    const r = await get(ARCHIVO_NUBE, { access: "private", useCache: false });
    if (r?.statusCode === 200) datos = JSON.parse(await new Response(r.stream).text());
  } catch {
    datos = memoria?.datos ?? {}; // si la nube falla, seguimos con lo que había
  }
  memoria = { datos, leido: Date.now() };
  return datos;
}

const archivoLocal = (clave: string) => path.join(CARPETA_LOCAL, `${clave.replace(/[^\w/-]/g, "_")}.json`);

export async function leer<T>(clave: string): Promise<T | null> {
  if (EN_NUBE) return ((await cargarNube())[clave] as T) ?? null;
  try {
    return JSON.parse(await readFile(archivoLocal(clave), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function guardar(clave: string, valor: unknown) {
  if (EN_NUBE) {
    const datos = await cargarNube();
    datos[clave] = valor;
    cambios = true;
    return;
  }
  const archivo = archivoLocal(clave);
  await mkdir(path.dirname(archivo), { recursive: true });
  await writeFile(archivo, JSON.stringify(valor), "utf8");
}

/** Todas las claves que empiezan con un prefijo (ej. "detalles/"). */
export async function claves(prefijo: string): Promise<string[]> {
  if (EN_NUBE) return Object.keys(await cargarNube()).filter((k) => k.startsWith(prefijo));
  const { readdir } = await import("node:fs/promises");
  try {
    const archivos = await readdir(path.join(CARPETA_LOCAL, prefijo));
    return archivos.map((a) => prefijo + a.replace(/\.json$/, ""));
  } catch {
    return [];
  }
}

/** Sube a la nube lo guardado (se llama una vez, al final de cada búsqueda). */
export async function confirmar() {
  if (!EN_NUBE || !cambios || !memoria) return;
  await put(ARCHIVO_NUBE, JSON.stringify(memoria.datos), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
  cambios = false;
}

/** Empezar una búsqueda con lo último que hay en la nube (evita pisar datos de otra copia del servidor). */
export async function refrescar() {
  if (EN_NUBE) await cargarNube(true);
}
