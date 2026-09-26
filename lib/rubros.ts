// Rubros que la app sabe atender. Cada uno define qué códigos ONU (UNSPSC) le interesan
// y qué datos de ejemplo usa. Agregar un rubro = agregar una entrada aquí + sus archivos en data/.

export type RubroId = "ferreteria" | "libreria" | "aseo";

export interface Rubro {
  id: RubroId;
  nombre: string;
  descripcion: string;
  /** Prefijos de código ONU: un ítem es del rubro si su código parte con alguno. */
  prefijos: string[];
  /** Negocio de ejemplo para la demo. */
  ejemplo: { negocio: string; comuna: string };
  archivos: { lista: string; referencias: string; compras: string };
}

export const RUBROS: Record<RubroId, Rubro> = {
  ferreteria: {
    id: "ferreteria",
    nombre: "Ferretería",
    descripcion: "Construcción, herramientas, pinturas y fijaciones",
    prefijos: ["27", "30", "31"],
    ejemplo: { negocio: "Ferretería Don Tito", comuna: "Ovalle" },
    archivos: { lista: "lista_precios_demo.csv", referencias: "precios_referencia_demo.json", compras: "demo_licitaciones.json" },
  },
  libreria: {
    id: "libreria",
    nombre: "Librería y oficina",
    descripcion: "Papel, útiles escolares y de oficina, tóner",
    prefijos: ["44", "141115"],
    ejemplo: { negocio: "Librería El Estudiante", comuna: "La Serena" },
    archivos: {
      lista: "rubros/libreria/lista_precios.csv",
      referencias: "rubros/libreria/precios_referencia.json",
      compras: "rubros/libreria/demo_licitaciones.json",
    },
  },
  aseo: {
    id: "aseo",
    nombre: "Aseo e higiene",
    descripcion: "Limpieza, desinfección, papel higiénico y bolsas",
    prefijos: ["47", "141117", "531316"],
    ejemplo: { negocio: "Aseo Brillante", comuna: "Coquimbo" },
    archivos: {
      lista: "rubros/aseo/lista_precios.csv",
      referencias: "rubros/aseo/precios_referencia.json",
      compras: "rubros/aseo/demo_licitaciones.json",
    },
  },
};

export const LISTA_RUBROS = Object.values(RUBROS);

export function esRubro(id: unknown): id is RubroId {
  return typeof id === "string" && id in RUBROS;
}

export function esItemDelRubro(codigoProducto: string, rubro: Rubro) {
  const c = String(codigoProducto);
  return rubro.prefijos.some((p) => c.startsWith(p));
}

export function esCompraDelRubro(items: { codigoProducto: string }[], rubro: Rubro) {
  return items.some((i) => esItemDelRubro(i.codigoProducto, rubro));
}

export const COMUNAS_POR_PROVINCIA: { provincia: string; comunas: string[] }[] = [
  { provincia: "Elqui", comunas: ["La Serena", "Coquimbo", "Andacollo", "La Higuera", "Paihuano", "Vicuña"] },
  { provincia: "Limarí", comunas: ["Ovalle", "Combarbalá", "Monte Patria", "Punitaqui", "Río Hurtado"] },
  { provincia: "Choapa", comunas: ["Illapel", "Canela", "Los Vilos", "Salamanca"] },
];

export const TODAS_LAS_COMUNAS = COMUNAS_POR_PROVINCIA.flatMap((p) => p.comunas);
