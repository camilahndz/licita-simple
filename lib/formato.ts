const CLP = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });

export const clp = (n: number) => CLP.format(Math.round(n));
export const numero = (n: number) => NUM.format(n);
export const IVA = 0.19;

/** Unidad en minúscula y en plural simple: "Saco" x 200 -> "sacos". */
export function unidadPlural(unidad: string, cantidad: number) {
  const u = unidad.trim().toLowerCase();
  if (!u || u === "unidad no definida") return cantidad === 1 ? "unidad" : "unidades";
  if (cantidad === 1) return u;
  if (/[aeiouáéó]$/.test(u) || /[tkc]$/.test(u)) return u + "s"; // saco→sacos, kit→kits
  if (u.endsWith("z")) return u.slice(0, -1) + "ces";
  if (/ón$/.test(u)) return u.slice(0, -2) + "ones"; // galón→galones
  return u.endsWith("s") ? u : u + "es"; // unidad→unidades
}

/** Monto corto y fácil de leer: $1,6 millones · $858 mil · $4.290 */
export function clpCorto(n: number) {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    const texto = m.toLocaleString("es-CL", { maximumFractionDigits: m < 10 ? 1 : 0 });
    return `$${texto} ${texto === "1" ? "millón" : "millones"}`; // 1 millón · 1,3 millones
  }
  if (n >= 10_000) return `$${Math.round(n / 1000).toLocaleString("es-CL")} mil`;
  return clp(n);
}

/** "Ferretería Don Tito" -> "DT" (ignora palabras genéricas del rubro). */
export function iniciales(nombre: string) {
  const genericas = /^(ferreter[ií]a|librer[ií]a|aseo|comercial|distribuidora|spa|ltda)$/i;
  const palabras = nombre.split(/\s+/).filter((p) => p && !genericas.test(p) && !/^(de|del|la|el|los|las|y)$/i.test(p));
  const base = palabras.length ? palabras : nombre.split(/\s+/);
  return base.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("") || "LS";
}
