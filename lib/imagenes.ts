import type { Compra } from "./tipos";

// Fotos reales de Unsplash (licencia libre de Unsplash). Se cargan desde internet;
// si no hay conexión, el componente <Foto> muestra un fondo de color con ícono.
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;

export const FOTOS = {
  cemento: { src: u("1701850009190-2859ba2aeea6"), alt: "Albañil aplicando mortero sobre un muro de ladrillos" },
  pintura: { src: u("1562259949-e8e7689d7828"), alt: "Rodillo pintando una pared" },
  herramientas: { src: u("1426927308491-6380b6a9936f"), alt: "Herramientas de mano ordenadas en un panel" },
  tubos: { src: u("1650551182991-b07558247564"), alt: "Tuberías con llaves de paso" },
  electricidad: { src: u("1518181835702-6eef8b4b2113"), alt: "Cables eléctricos enrollados" },
  madera: { src: u("1634672652995-ee7525bce595"), alt: "Madera dimensionada apilada" },
  fijaciones: { src: u("1613945831677-383c19ad7721"), alt: "Tornillos sobre una mesa de madera" },
  ferreteria: { src: u("1759200165738-6366977a73c6"), alt: "Muro de una ferretería con herramientas colgadas" },
  oficina: { src: u("1654931800100-2ecf6eee7c64"), alt: "Útiles de oficina: calculadora, tijeras, corchetera y libreta" },
  aseo: { src: u("1563453392212-326f5e854473"), alt: "Mano con una botella de limpieza en spray" },
} as const;

export type ClaveFoto = keyof typeof FOTOS;

const REGLAS: [string, ClaveFoto][] = [
  ["44", "oficina"],
  ["141115", "oficina"],
  ["47", "aseo"],
  ["141117", "aseo"],
  ["531316", "aseo"],
  ["3121", "pintura"],
  ["30111", "cemento"],
  ["30131", "cemento"],
  ["30102", "cemento"],
  ["30103", "madera"],
  ["3015", "ferreteria"],
  ["30161", "ferreteria"],
  ["4014", "tubos"],
  ["2612", "electricidad"],
  ["39", "electricidad"],
  ["2711", "herramientas"],
  ["2712", "herramientas"],
  ["30191", "herramientas"],
  ["3116", "fijaciones"],
  ["46", "herramientas"],
];

export function fotoDe(compra: Compra) {
  for (const item of compra.items) {
    const regla = REGLAS.find(([p]) => item.codigoProducto.startsWith(p));
    if (regla) return { clave: regla[1], ...FOTOS[regla[1]] };
  }
  return { clave: "ferreteria" as ClaveFoto, ...FOTOS.ferreteria };
}
