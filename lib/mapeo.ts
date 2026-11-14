import type { Compra, Fuente, ItemCompra } from "./tipos";

// Forma (parcial) del detalle de una licitación en la API de Mercado Público.
export interface DetalleApi {
  CodigoExterno: string;
  Nombre: string;
  Tipo?: string;
  MontoEstimado?: number | null;
  FechaCierre?: string | null;
  Fechas?: { FechaCierre?: string | null; FechaPublicacion?: string | null } | null;
  Comprador?: { NombreOrganismo?: string; ComunaUnidad?: string; RegionUnidad?: string } | null;
  Items?: {
    Listado?: {
      Correlativo?: number;
      CodigoProducto?: number | string;
      NombreProducto?: string;
      Descripcion?: string;
      UnidadMedida?: string;
      Cantidad?: number;
    }[];
  } | null;
}

const COMUNAS_COQUIMBO = [
  "La Serena", "Coquimbo", "Andacollo", "La Higuera", "Paihuano", "Vicuña", "Illapel", "Canela",
  "Los Vilos", "Salamanca", "Ovalle", "Combarbalá", "Monte Patria", "Punitaqui", "Río Hurtado",
];

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Si la API no trae comuna, la deducimos del nombre del organismo. */
export function deducirComuna(organismo: string, comuna?: string) {
  if (comuna && comuna.trim()) return comuna.trim();
  const o = sinTildes(organismo);
  return COMUNAS_COQUIMBO.find((c) => o.includes(sinTildes(c))) ?? "";
}

export function esRegionCoquimbo(region?: string) {
  return !!region && sinTildes(region).includes("coquimbo");
}

export function mapearDetalle(
  d: DetalleApi,
  fuente: Fuente,
  extra: { fechaCierre?: string; fechaPublicacion?: string; frase?: string | null } = {},
): Compra {
  const organismo = d.Comprador?.NombreOrganismo?.trim() || "Organismo sin nombre";
  const items: ItemCompra[] = (d.Items?.Listado ?? []).map((it, i) => ({
    correlativo: it.Correlativo ?? i + 1,
    codigoProducto: String(it.CodigoProducto ?? ""),
    nombreProducto: (it.NombreProducto ?? "").trim(),
    descripcion: (it.Descripcion ?? "").trim(),
    unidad: (it.UnidadMedida ?? "").trim(),
    cantidad: Number(it.Cantidad ?? 0),
  }));
  return {
    codigo: d.CodigoExterno,
    nombre: d.Nombre,
    organismo,
    comuna: deducirComuna(organismo, d.Comprador?.ComunaUnidad),
    region: d.Comprador?.RegionUnidad ?? "",
    tipo: d.Tipo ?? "",
    montoEstimado: d.MontoEstimado ? Number(d.MontoEstimado) : null,
    fechaPublicacion: extra.fechaPublicacion ?? d.Fechas?.FechaPublicacion ?? null,
    fechaCierre: extra.fechaCierre ?? d.Fechas?.FechaCierre ?? d.FechaCierre ?? "",
    items,
    frase: extra.frase ?? null,
    fuente,
  };
}

const MENORES = new Set(["de", "del", "la", "las", "los", "el", "y", "e", "en"]);

/** "I MUNICIPALIDAD DE ANDACOLLO" -> "I. Municipalidad de Andacollo" (la API a veces viene en mayúsculas). */
export function organismoLegible(organismo: string) {
  const esMayus = organismo === organismo.toUpperCase();
  const base = esMayus
    ? organismo
        .toLowerCase()
        .split(/\s+/)
        .map((p, i) => (i > 0 && MENORES.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
        .join(" ")
    : organismo;
  return base.replace(/^I\s+(?=Municipalidad)/, "I. ");
}

/** "I. Municipalidad de Ovalle" -> "La Municipalidad de Ovalle" */
export function nombreCorto(organismo: string, comuna: string) {
  if (/municipalidad/i.test(organismo) && comuna) return `La Municipalidad de ${comuna}`;
  const limpio = organismo.replace(/\s+/g, " ").trim();
  const titulo = limpio.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  return titulo.length > 42 ? titulo.slice(0, 40) + "…" : titulo;
}
