import "server-only";
import { claves, confirmar, guardar, leer, refrescar } from "./almacen";
import { diasHasta } from "./fechas";
import { esRegionCoquimbo, mapearDetalle, type DetalleApi } from "./mapeo";
import { esCompraDelRubro, type Rubro } from "./rubros";
import type { Compra } from "./tipos";

// Conexión a la API de Mercado Público.
// Reglas de la API: máx. 10.000 consultas diarias y NO acepta consultas simultáneas.
// Por eso todas las llamadas pasan por una cola (una a la vez, con pausa) y se guardan en caché.

const BASE = "https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json";
const PAUSA_MS = 2500; // la API rechaza pausas más cortas con "peticiones simultáneas"
// Cada búsqueda (una "tanda") pide detalles nuevos hasta gastar este tiempo y deja el resto para la siguiente.
// Vercel corta la función a los 300 s; cada consulta tarda ~4 s (pausa de 2,5 s + respuesta).
const PRESUPUESTO_TANDA_MS = 200_000;
const REINTENTOS = 3;
const EDAD_MAX_LISTADO_MIN = 60;

// Claves del caché (ver lib/almacen.ts: archivos locales o un solo archivo en Vercel Blob).
const CLAVE_LISTADO = "activas_municipios";
const CLAVE_RESULTADO = "coquimbo_ferreteras";
const claveDetalle = (codigo: string) => `detalles/${codigo.replace(/[^\w-]/g, "_")}`;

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
  const cache = await leer<{ guardado: string; listado: ResumenListado[] }>(CLAVE_LISTADO);
  if (cache && Date.now() - new Date(cache.guardado).getTime() < EDAD_MAX_LISTADO_MIN * 60_000) return cache;
  const listado: ResumenListado[] = [];
  for (const m of MUNICIPIOS_COQUIMBO) {
    const r = await consultar({ estado: "activas", CodigoOrganismo: m.codigo });
    for (const l of (r.Listado ?? []) as unknown as Omit<ResumenListado, "comuna">[]) listado.push({ ...l, comuna: m.comuna });
  }
  const data = { guardado: new Date().toISOString(), listado };
  await guardar(CLAVE_LISTADO, data);
  return data;
}

// ---------- Detalle ----------
export async function detalle(codigo: string): Promise<DetalleApi | null> {
  const cache = await leer<DetalleApi>(claveDetalle(codigo));
  if (cache) return cache;
  const r = await consultar({ codigo });
  const d = r.Listado?.[0] ?? null;
  if (d) await guardar(claveDetalle(codigo), d);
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
  const r = await leer<ResultadoBusqueda>(CLAVE_RESULTADO);
  return {
    enCurso: busquedaEnCurso !== null,
    actualizado: r?.actualizado ?? null,
    pendientes: r?.pendientes ?? null,
    revisadas: r?.detallesRevisados ?? null,
    total: r?.activasEnMunicipios ?? null,
  };
}

/** Solo una búsqueda a la vez (la API no permite consultas simultáneas). */
export function buscarComprasCoquimbo(): Promise<ResultadoBusqueda> {
  busquedaEnCurso ??= ejecutarBusqueda().finally(async () => {
    busquedaEnCurso = null;
    await confirmar().catch(() => null); // sube a la nube lo avanzado, aunque la búsqueda haya fallado a medias
  });
  return busquedaEnCurso;
}

async function ejecutarBusqueda(): Promise<ResultadoBusqueda> {
  const inicio = Date.now();
  await refrescar();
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
    let d = await leer<DetalleApi>(claveDetalle(c.CodigoExterno));
    if (!d) {
      if (Date.now() - inicio > PRESUPUESTO_TANDA_MS) {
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
  await guardar(CLAVE_RESULTADO, resultado);
  return resultado;
}

/** Compras reales del rubro ya revisadas (desde caché, sin gastar consultas). */
export async function comprasRealesGuardadas(rubro: Rubro): Promise<{ resultado: ResultadoBusqueda | null; compras: Compra[] }> {
  const resultado = await leer<ResultadoBusqueda>(CLAVE_RESULTADO);
  if (!resultado) return { resultado: null, compras: [] };
  const compras: Compra[] = [];
  for (const clave of await claves("detalles/")) {
    const d = await leer<DetalleApi>(clave);
    if (!d) continue;
    const c = mapearDetalle(d, "api");
    const abierta = c.fechaCierre && diasHasta(c.fechaCierre) >= 0;
    if (abierta && esRegionCoquimbo(c.region) && esCompraDelRubro(c.items, rubro)) compras.push(c);
  }
  return { resultado, compras };
}
