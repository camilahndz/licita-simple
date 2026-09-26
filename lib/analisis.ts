import { diasHasta } from "./fechas";
import type { Analisis, Compra, Criterio, Etiqueta, LineaCruce, PrecioReferencia, Producto } from "./tipos";

// Umbrales de la regla de conveniencia. Están aquí para poder ajustarlos en un solo lugar.
export const REGLA = {
  coberturaMuyBuena: 0.8, // cubres 80% o más de los productos
  coberturaBuena: 0.5, // cubres al menos la mitad
  diasMinimos: 3, // tiempo razonable para preparar la oferta
};

export function cruzar(compra: Compra, lista: Producto[], referencias: Record<string, PrecioReferencia>): LineaCruce[] {
  const porCodigo = new Map(lista.map((p) => [p.codigo_onu, p]));
  // Familia = primeros 6 dígitos del código ONU (ej. 311620 = clavos).
  const porFamilia = new Map<string, Producto>();
  for (const p of lista) if (!porFamilia.has(p.codigo_onu.slice(0, 6))) porFamilia.set(p.codigo_onu.slice(0, 6), p);
  return compra.items.map((item) => {
    const exacto = porCodigo.get(item.codigoProducto) ?? null;
    const producto = exacto ?? porFamilia.get(item.codigoProducto.slice(0, 6)) ?? null;
    const ref = referencias[item.codigoProducto]?.precio_promedio ?? null;
    if (!producto) {
      return { item, producto: null, estado: "no_cubre", subtotal: null, referenciaUnit: ref, subtotalReferencia: null };
    }
    return {
      item,
      producto,
      estado: !exacto ? "parecido" : producto.stock >= item.cantidad ? "cubre" : "stock_corto",
      subtotal: producto.precio_neto * item.cantidad,
      referenciaUnit: ref,
      subtotalReferencia: ref !== null ? ref * item.cantidad : null,
    };
  });
}

const pct = (x: number) => `${Math.round(Math.abs(x) * 100)}%`;

export function analizar(compra: Compra, lista: Producto[], referencias: Record<string, PrecioReferencia>): Analisis {
  const lineas = cruzar(compra, lista, referencias);
  const cubiertas = lineas.filter((l) => l.estado !== "no_cubre");
  const total = lineas.length;
  const cubiertos = cubiertas.length;
  const parecidos = cubiertas.filter((l) => l.estado === "parecido").length;
  const cobertura = total ? cubiertos / total : 0;
  const miTotal = cubiertas.reduce((s, l) => s + (l.subtotal ?? 0), 0);

  // Comparamos solo las líneas que tienen precio de referencia.
  const comparables = cubiertas.filter((l) => l.subtotalReferencia !== null);
  const totalReferencia = comparables.length ? comparables.reduce((s, l) => s + (l.subtotalReferencia ?? 0), 0) : null;
  const miTotalComparable = comparables.reduce((s, l) => s + (l.subtotal ?? 0), 0);
  const diferenciaPct = totalReferencia ? (miTotalComparable - totalReferencia) / totalReferencia : null;

  const diasAlCierre = diasHasta(compra.fechaCierre);

  // Para "Muy buena" solo cuentan los productos que tienes exactos, no los parecidos.
  const coberturaExacta = total ? (cubiertos - parecidos) / total : 0;
  const okCobertura = coberturaExacta >= REGLA.coberturaMuyBuena;
  const okPrecio = diferenciaPct === null ? null : diferenciaPct <= 0;
  const okPlazo = diasAlCierre >= REGLA.diasMinimos;

  let etiqueta: Etiqueta = "con_calma";
  if (okCobertura && okPrecio !== false && okPlazo) etiqueta = "muy_buena";
  else if (cobertura >= REGLA.coberturaBuena) etiqueta = "buena";

  const criterios: Criterio[] = [
    {
      ok: okCobertura,
      texto:
        parecidos && parecidos === cubiertos
          ? `Tienes ${cubiertos === 1 ? "algo parecido" : `${cubiertos} parecidos`}, no lo mismo`
          : cubiertos === total
            ? parecidos
              ? `Tienes todo (${parecidos} ${parecidos === 1 ? "parecido" : "parecidos"})`
              : "Tienes todo lo que piden"
            : `Tienes ${cubiertos} de ${total} productos`,
    },
    okPrecio === null
      ? { ok: null, texto: "Sin precio del Estado para comparar" }
      : {
          ok: okPrecio,
          texto: okPrecio ? `${pct(diferenciaPct!)} más barato que el Estado` : `${pct(diferenciaPct!)} más caro que el Estado`,
        },
    {
      ok: okPlazo,
      texto: diasAlCierre <= 0 ? "Cierra hoy" : diasAlCierre === 1 ? "Cierra mañana" : `${diasAlCierre} días para preparar la oferta`,
    },
  ];

  let porQue: string;
  if (etiqueta === "muy_buena") {
    porQue = "Tienes lo que piden, a buen precio y con tiempo.";
  } else if (etiqueta === "buena") {
    if (okCobertura && !okPlazo) porQue = "Tienes casi todo, pero cierra muy pronto.";
    else if (okCobertura && okPrecio === false) porQue = "Tienes casi todo, pero tu precio es alto.";
    else if (parecidos) porQue = "Tienes productos parecidos: revisa que sirvan.";
    else porQue = "Te faltan productos: revisa si aceptan ofertas por una parte.";
  } else {
    porQue = "Tienes pocos de los productos que piden.";
  }

  return {
    compra, lineas, cubiertos, parecidos, total, cobertura, miTotal, miTotalComparable, totalReferencia,
    lineasConReferencia: comparables.length, diferenciaPct, diasAlCierre, etiqueta, criterios, porQue,
  };
}

const RANGO: Record<Etiqueta, number> = { muy_buena: 0, buena: 1, con_calma: 2 };

export function ordenarPorConveniencia(a: Analisis[]) {
  return [...a].sort(
    (x, y) => RANGO[x.etiqueta] - RANGO[y.etiqueta] || y.cobertura - x.cobertura || x.diasAlCierre - y.diasAlCierre,
  );
}

export const NOMBRE_ETIQUETA: Record<Etiqueta, string> = {
  muy_buena: "Muy buena",
  buena: "Buena",
  con_calma: "Con calma",
};

/** Qué pide: frase escrita (demo) o el producto de mayor cantidad (API). */
export function queNecesita(a: Analisis) {
  if (a.compra.frase) return a.compra.frase;
  const n = a.compra.items.length;
  if (n === 0) return "productos";
  const principal = a.compra.items.find((i) => i.nombreProducto) ?? a.compra.items[0];
  const nombre = (principal.nombreProducto || principal.descripcion).toLowerCase();
  return n === 1 ? nombre : `${nombre} y ${n - 1} ${n - 1 === 1 ? "producto más" : "productos más"}`;
}
