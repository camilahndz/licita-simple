import "server-only";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { diasHasta } from "./fechas";
import { esRegionCoquimbo, mapearDetalle, type DetalleApi } from "./mapeo";
import { esCompraDelRubro, type Rubro } from "./rubros";
import type { Compra } from "./tipos";

// Conexión a la API de Mercado Público.
// Reglas de la API: máx. 10.000 consultas diarias y NO acepta consultas simultáneas.
// Por eso todas las llamadas pasan por una cola (una a la vez, con pausa) y se guardan en caché.

const BASE = "https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json";
const PAUSA_MS = 2500; // la API rechaza pausas más cortas con "peticiones simultáneas"
const MAX_DETALLES_POR_BUSQUEDA = 30;
const REINTENTOS = 3;
const EDAD_MAX_LISTADO_MIN = 60;

// En Vercel solo se puede escribir en /tmp (y se borra cada tanto); en tu computador, en data/cache.
const CACHE = process.env.VERCEL ? "/tmp/radar-cache" : path.join(process.cwd(), "data", "cache");
const CACHE_DETALLES = path.join(CACHE, "detalles");
const ARCHIVO_LISTADO = path.join(CACHE, "activas_municipios.json");
const ARCHIVO_RESULTADO = path.join(CACHE, "coquimbo_ferreteras.json");

export function hayTicket() {
  return !!process.env.MP_TICKET?.trim();
}

export class ErrorMercadoPublico extends Error {
  constructor(mensaje: string, public codigo?: number) {
    super(mensaje);
  }
}

// ---------- Cola secuencial ----------
let cola: Promise<unknown> = Promise.resolve();
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

function enCola<T>(tarea: () => Promise<T>): Promise<T> {
  const siguiente = cola.then(tarea, tarea);
  cola = siguiente.then(() => esperar(PAUSA_MS), () => esperar(PAUSA_MS));
  return siguiente;
}

/** Consulta con reintentos: si la API dice "peticiones simultáneas" (10500), espera y vuelve a intentar. */
async function consultar(params: Record<string, string>): Promise<{ Cantidad?: number; Listado?: DetalleApi[] }> {
  for (let intento = 1; ; intento++) {
    try {
      return await consultarUnaVez(params);
    } catch (e) {
      const simultaneas = e instanceof ErrorMercadoPublico && e.codigo === 10500;
      if (!simultaneas || intento >= REINTENTOS) throw e;
      await esperar(4000 * intento);
    }
  }
}

async function consultarUnaVez(params: Record<string, string>): Promise<{ Cantidad?: number; Listado?: DetalleApi[] }> {
  const ticket = process.env.MP_TICKET?.trim();
  if (!ticket) throw new ErrorMercadoPublico("No hay ticket configurado (MP_TICKET en .env.local).");
  const url = `${BASE}?${new URLSearchParams({ ...params, ticket })}`;
  return enCola(async () => {
    let res: Response;
    try {
      res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(45_000) });
    } catch {
      throw new ErrorMercadoPublico("No pudimos conectarnos con Mercado Público.");
    }
    const json = await res.json().catch(() => null);
    if (!json) throw new ErrorMercadoPublico(`Mercado Público respondió algo inesperado (HTTP ${res.status}).`);
    // Cuando hay error la API responde { Codigo, Mensaje } en vez de { Listado }.
    if (!json.Listado) {
      throw new ErrorMercadoPublico(`Mercado Público: ${json.Mensaje ?? "error sin mensaje"} (código ${json.Codigo ?? "?"}).`, Number(json.Codigo));
    }
    return json;
  });
}

// ---------- Caché en archivos JSON ----------
async function leer<T>(archivo: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(archivo, "utf8")) as T;
  } catch {
    return null;
  }
}
async function guardar(archivo: string, data: unknown) {
  await mkdir(path.dirname(archivo), { recursive: true });
  await writeFile(archivo, JSON.stringify(data), "utf8");
}
const nombreDetalle = (codigo: string) => path.join(CACHE_DETALLES, `${codigo.replace(/[^\w-]/g, "_")}.json`);

// ---------- Municipalidades de la Región de Coquimbo ----------
// Códigos de organismo comprador en Mercado Público (obtenidos con el servicio
// Empresas/BuscarComprador de la API el 25-09-2026).
export const MUNICIPIOS_COQUIMBO: { codigo: string; comuna: string }[] = [
  { codigo: "87976", comuna: "La Serena" },
  { codigo: "87901", comuna: "Coquimbo" },
  { codigo: "119639", comuna: "Andacollo" },
  { codigo: "116410", comuna: "La Higuera" },
  { codigo: "118075", comuna: "Paihuano" },
  { codigo: "115303", comuna: "Vicuña" },
  { codigo: "99860", comuna: "Ovalle" },
  { codigo: "115297", comuna: "Combarbalá" },
  { codigo: "112924", comuna: "Monte Patria" },
  { codigo: "117588", comuna: "Punitaqui" },
  { codigo: "114075", comuna: "Río Hurtado" },
  { codigo: "115164", comuna: "Illapel" },
  { codigo: "84473", comuna: "Canela" },
  { codigo: "116401", comuna: "Los Vilos" },
  { codigo: "116295", comuna: "Salamanca" },
];

// ---------- Listado de compras activas por municipalidad ----------
export interface ResumenListado {
  CodigoExterno: string;
  Nombre: string;
  CodigoEstado: number;
  FechaCierre: string | null;
  comuna: string;
}

/** 15 consultas (una por muni), en fila. Se guarda en caché por 60 minutos. */
export async function activasMunicipios(): Promise<{ guardado: string; listado: ResumenListado[] }> {
  const cache = await leer<{ guardado: string; listado: ResumenListado[] }>(ARCHIVO_LISTADO);
  if (cache && Date.now() - new Date(cache.guardado).getTime() < EDAD_MAX_LISTADO_MIN * 60_000) return cache;
  const listado: ResumenListado[] = [];
  for (const m of MUNICIPIOS_COQUIMBO) {
    const r = await consultar({ estado: "activas", CodigoOrganismo: m.codigo });
    for (const l of (r.Listado ?? []) as unknown as Omit<ResumenListado, "comuna">[]) listado.push({ ...l, comuna: m.comuna });
  }
  const data = { guardado: new Date().toISOString(), listado };
  await guardar(ARCHIVO_LISTADO, data);
  return data;
}

// ---------- Detalle ----------
export async function detalle(codigo: string): Promise<DetalleApi | null> {
  const cache = await leer<DetalleApi>(nombreDetalle(codigo));
  if (cache) return cache;
  const r = await consultar({ codigo });
  const d = r.Listado?.[0] ?? null;
  if (d) await guardar(nombreDetalle(codigo), d);
  return d;
}

// ---------- Búsqueda: compras activas de las munis -> detalles (el rubro se filtra al leer) ----------
export interface ResultadoBusqueda {
  actualizado: string;
  activasEnMunicipios: number;
  detallesRevisados: number;
  detallesNuevos: number;
  pendientes: number; // compras que faltan por revisar (quedan para la próxima búsqueda)
  revisadas: string[]; // códigos con detalle en caché (el rubro se filtra al leer)
  encontradas?: string[]; // formato antiguo (solo ferreterías)
}

let busquedaEnCurso: Promise<ResultadoBusqueda> | null = null;

/** Estado para la pantalla: si hay una búsqueda corriendo y cuándo terminó la última. */
export async function estadoBusqueda() {
  const r = await leer<ResultadoBusqueda>(ARCHIVO_RESULTADO);
  return { enCurso: busquedaEnCurso !== null, actualizado: r?.actualizado ?? null };
}

/** Solo una búsqueda a la vez (la API no permite consultas simultáneas). */
export function buscarComprasCoquimbo(): Promise<ResultadoBusqueda> {
  busquedaEnCurso ??= ejecutarBusqueda().finally(() => (busquedaEnCurso = null));
  return busquedaEnCurso;
}

async function ejecutarBusqueda(): Promise<ResultadoBusqueda> {
  const { listado } = await activasMunicipios();
  // Primero las que cierran antes (son las más urgentes de revisar).
  const abiertas = listado
    .filter((l) => !l.FechaCierre || diasHasta(l.FechaCierre) >= 0)
    .sort((a, b) => (a.FechaCierre ?? "").localeCompare(b.FechaCierre ?? ""));

  const revisadas = new Set<string>();
  let revisados = 0;
  let nuevos = 0;
  let pendientes = 0;
  let fallosSeguidos = 0;

  for (const c of abiertas) {
    let d = await leer<DetalleApi>(nombreDetalle(c.CodigoExterno));
    if (!d) {
      if (nuevos >= MAX_DETALLES_POR_BUSQUEDA) {
        pendientes++;
        continue;
      }
      try {
        d = await detalle(c.CodigoExterno);
        fallosSeguidos = 0;
        nuevos++;
      } catch (e) {
        // Un detalle que falla no bota la búsqueda completa; tres fallos seguidos, sí.
        if (++fallosSeguidos >= 3) {
          if (revisados === 0) throw e;
          break;
        }
        pendientes++;
        continue;
      }
    }
    revisados++;
    if (d) revisadas.add(c.CodigoExterno);
  }

  const resultado: ResultadoBusqueda = {
    actualizado: new Date().toISOString(),
    activasEnMunicipios: abiertas.length,
    detallesRevisados: revisados,
    detallesNuevos: nuevos,
    pendientes,
    revisadas: [...revisadas],
  };
  await guardar(ARCHIVO_RESULTADO, resultado);
  return resultado;
}

/** Compras reales del rubro ya revisadas (desde caché, sin gastar consultas). */
export async function comprasRealesGuardadas(rubro: Rubro): Promise<{ resultado: ResultadoBusqueda | null; compras: Compra[] }> {
  const resultado = await leer<ResultadoBusqueda>(ARCHIVO_RESULTADO);
  if (!resultado) return { resultado: null, compras: [] };
  const compras: Compra[] = [];
  let archivos: string[] = [];
  try {
    archivos = await readdir(CACHE_DETALLES);
  } catch {
    archivos = [];
  }
  for (const archivo of archivos) {
    const d = await leer<DetalleApi>(path.join(CACHE_DETALLES, archivo));
    if (!d) continue;
    const c = mapearDetalle(d, "api");
    const abierta = c.fechaCierre && diasHasta(c.fechaCierre) >= 0;
    if (abierta && esRegionCoquimbo(c.region) && esCompraDelRubro(c.items, rubro)) compras.push(c);
  }
  return { resultado, compras };
}
