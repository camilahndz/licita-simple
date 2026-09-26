import { Check, ChevronRight, Lock, X } from "lucide-react";
import Link from "next/link";
import { queNecesita, REGLA } from "@/lib/analisis";
import { cuandoCierra } from "@/lib/fechas";
import { clpCorto } from "@/lib/formato";
import { fotoDe } from "@/lib/imagenes";
import { nombreCorto } from "@/lib/mapeo";
import type { Analisis } from "@/lib/tipos";
import { cn } from "@/lib/utils";
import { Foto } from "./foto";
import { IconoCategoria } from "./icono-categoria";
import { DatoEjemplo, EtiquetaChip, Semaforo, colorDias } from "./marcas";

// En la lista basta la comuna ("La Higuera"); si no es una muni, el nombre corto del organismo.
const titulo = (a: Analisis) =>
  /municipalidad/i.test(a.compra.organismo) && a.compra.comuna ? a.compra.comuna : nombreCorto(a.compra.organismo, a.compra.comuna);

// Si tienes casi todo pero no es "muy buena", decir por qué en la misma fila.
const motivo = (a: Analisis) => {
  if (a.etiqueta !== "buena" || a.cobertura < REGLA.coberturaMuyBuena) return null;
  if (a.diferenciaPct !== null && a.diferenciaPct > 0) return "tu precio es alto";
  // Hoy/mañana ya se ven en rojo/naranja: el motivo solo aporta si cierra en 2 días.
  if (a.diasAlCierre >= 2 && a.diasAlCierre < REGLA.diasMinimos) return "cierra muy pronto";
  return null;
};

const href = (a: Analisis) => `/compra/${encodeURIComponent(a.compra.codigo)}`;

/**
 * La mejor compra del día. Lo primero que se lee es la decisión:
 * quién compra, cuánto podrías vender y cuánto de lo pedido tienes.
 */
export function TarjetaDestacada({ a, bloqueo }: { a: Analisis; bloqueo: string | null }) {
  const foto = fotoDe(a.compra);
  const quien = nombreCorto(a.compra.organismo, a.compra.comuna);
  return (
    <Link
      href={href(a)}
      className="pressable group block overflow-hidden rounded-card bg-card shadow-[var(--card-shadow)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgb(0_0_0/0.04),0_18px_40px_-18px_rgb(0_0_0/0.25)]"
    >
      <div className="relative h-28 overflow-hidden sm:h-40 lg:h-44">
        <Foto
          src={foto.src}
          alt={foto.alt}
          prioridad
          className="absolute inset-0 size-full transition-transform duration-700 ease-[var(--ease-ios)] group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.32),transparent_55%)]" />
        <div className="absolute inset-x-4 top-4 flex flex-wrap gap-2">
          <EtiquetaChip etiqueta={a.etiqueta} sobreFoto />
          <Semaforo dias={a.diasAlCierre} sobreFoto />
        </div>
      </div>

      <div className="p-5 lg:p-6">
        <h2 className="text-title-2 font-bold lg:text-title-1">
          {quien} necesita {queNecesita(a)}
        </h2>
        <p className="mt-1 text-callout text-label-2">Cierra {cuandoCierra(a.compra.fechaCierre)}</p>

        <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4 rounded-2xl bg-fill px-4 py-4">
          <div>
            <p className="text-footnote text-label-2">Podrías vender</p>
            <p className="text-[2rem] font-bold leading-tight tracking-[-0.03em] num">{clpCorto(a.miTotal)}</p>
            <p className="text-footnote text-label-2">
              sin IVA{a.criterios[1].ok !== null && ` · ${a.criterios[1].texto}`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-footnote text-label-2">Tienes</p>
            <p className="text-title-2 font-bold leading-tight num">
              {a.cubiertos} de {a.total}
            </p>
            <p className="text-footnote text-label-2">productos</p>
          </div>
        </div>

        <Cruce a={a} />

        {bloqueo && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-bad-soft px-3 py-2.5 text-subhead font-medium text-bad-ink lg:hidden">
            <Lock className="mt-0.5 size-4 shrink-0" strokeWidth={2.4} aria-hidden />
            {bloqueo}
          </p>
        )}

        <div className="mt-4 flex items-center gap-3">
          {a.compra.fuente === "demo" && <DatoEjemplo />}
          <span className="ml-auto flex min-h-11 items-center gap-0.5 text-callout font-semibold text-tint">
            Ver detalle
            <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.6} aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** El cruce a la vista: qué productos de la compra tienes (✓) y cuáles no. */
function Cruce({ a }: { a: Analisis }) {
  const MAX = 6;
  const ordenadas = [...a.lineas].sort((x, y) => Number(x.estado === "no_cubre") - Number(y.estado === "no_cubre"));
  const visibles = ordenadas.slice(0, MAX);
  const extra = ordenadas.length - visibles.length;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`Tienes ${a.cubiertos} de ${a.total} productos`}>
      {visibles.map((l, i) => {
        const tiene = l.estado !== "no_cubre";
        return (
          <li
            key={l.item.correlativo}
            style={{ "--i": i } as React.CSSProperties}
            className={cn(
              "marcar inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-footnote font-medium",
              tiene ? "bg-ok-soft text-ok-ink" : "bg-gray-soft text-label-2",
            )}
          >
            {tiene ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={2.6} aria-hidden />}
            <span className={tiene ? "" : "line-through decoration-label-3"}>{l.item.nombreProducto || l.item.descripcion}</span>
            <span className="sr-only">{tiene ? "(lo tienes)" : "(no lo tienes)"}</span>
          </li>
        );
      })}
      {extra > 0 && <li className="inline-flex items-center rounded-full bg-gray-soft px-2.5 py-1 text-footnote font-medium text-label-2">+{extra} más</li>}
    </ul>
  );
}

/** Fila de lista: ícono de categoría, quién y qué pide, y el monto a la derecha. */
export function FilaCompra({ a }: { a: Analisis }) {
  const c = colorDias(a.diasAlCierre);
  const cierre = a.diasAlCierre <= 0 ? "Cierra hoy" : a.diasAlCierre === 1 ? "Cierra mañana" : `${a.diasAlCierre} días`;
  return (
    <Link
      href={href(a)}
      style={{ "--sep-inset": "70px" } as React.CSSProperties}
      className="group flex min-h-[76px] items-center gap-3.5 px-4 py-3 transition-colors duration-150 hover:bg-fill/60 active:bg-fill"
    >
      <IconoCategoria compra={a.compra} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-headline font-semibold">{titulo(a)}</p>
          {a.cubiertos > 0 && <p className="shrink-0 text-headline font-semibold num">{clpCorto(a.miTotal)}</p>}
        </div>
        <p className="line-clamp-2 text-subhead text-label-2">Necesita {queNecesita(a)}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-footnote text-label-2 num">
          <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap font-semibold", c.texto)}>
            <span className={cn("size-2 rounded-full", c.punto)} aria-hidden />
            {cierre}
          </span>
          <span aria-hidden>·</span>
          <span className="whitespace-nowrap">{a.cubiertos > 0 ? `Tienes ${a.cubiertos} de ${a.total}` : "No tienes estos productos"}</span>
          {motivo(a) && (
            <>
              <span aria-hidden>·</span>
              <span className="whitespace-nowrap font-medium text-warn-ink">{motivo(a)}</span>
            </>
          )}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-label-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
