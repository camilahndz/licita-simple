import { Check, ChevronLeft, ChevronRight, ExternalLink, FileText, Minus, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foto } from "@/components/foto";
import { DatoEjemplo, EtiquetaChip } from "@/components/marcas";
import { MedirAlVer } from "@/components/medir-al-ver";
import { queNecesita } from "@/lib/analisis";
import { unaCompra } from "@/lib/compras";
import { cargarDocumentos, resumenHabilidad } from "@/lib/datos";
import { cuandoCierra, fechaLarga, hora, textoDias } from "@/lib/fechas";
import { clp, clpCorto, numero, unidadPlural } from "@/lib/formato";
import { fotoDe } from "@/lib/imagenes";
import { nombreCorto, organismoLegible } from "@/lib/mapeo";
import type { Analisis, Criterio, LineaCruce } from "@/lib/tipos";
import { cn } from "@/lib/utils";

export default async function DetalleCompra({ params }: PageProps<"/compra/[codigo]">) {
  const { codigo } = await params;
  const a = await unaCompra(decodeURIComponent(codigo));
  if (!a) notFound();

  const c = a.compra;
  const foto = fotoDe(c);
  const { vencidos } = resumenHabilidad((await cargarDocumentos()).documentos);
  const vencido = vencidos[0] ?? null;
  const cierre = a.diasAlCierre > 1 ? `Cierra el ${fechaLarga(c.fechaCierre)}, ${hora(c.fechaCierre)} h` : `Cierra ${cuandoCierra(c.fechaCierre)}`;

  // Acción principal + (si aplica) una sola línea de aviso debajo.
  const accion = (
    <div className="space-y-2">
      <Link
        href={`/cotizacion/${encodeURIComponent(c.codigo)}`}
        className={cn(
          "flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-tint px-6 text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98]",
          a.cubiertos === 0 && "pointer-events-none opacity-40",
        )}
        aria-disabled={a.cubiertos === 0}
      >
        <FileText className="size-5" aria-hidden />
        Armar cotización
      </Link>
      {vencido && (
        <Link href={`/documentos#${vencido.id}`} className="flex items-center justify-center gap-1 text-footnote font-medium text-bad-ink hover:underline">
          Antes de enviarla, renueva tu {vencido.nombre_corto.replace(/^certificado /, "")}
          <ChevronRight className="size-3.5" strokeWidth={2.6} aria-hidden />
        </Link>
      )}
    </div>
  );

  return (
    <main className="pb-36 lg:pb-12">
      <MedirAlVer evento="compra_abierta" props={{ codigo: c.codigo, etiqueta: a.etiqueta }} />
      <Link href="/hoy" className="hidden min-h-11 items-center px-3 pt-8 text-body text-tint hover:opacity-80 lg:flex">
        <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden />
        Lo de hoy
      </Link>

      {/* Foto: franja a sangre en celular, tarjeta baja en computador */}
      <div className="relative h-44 w-full overflow-hidden lg:mx-4 lg:mt-3 lg:h-40 lg:w-auto lg:rounded-card">
        <Foto src={foto.src} alt={foto.alt} prioridad className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.35),transparent_45%)]" />
        <Link
          href="/hoy"
          aria-label="Volver a Lo de hoy"
          className="glass-dark absolute left-4 top-[calc(var(--safe-top)+12px)] grid size-11 place-items-center rounded-full text-white lg:hidden"
        >
          <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden />
        </Link>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-grouped px-4 pt-6 lg:mt-0 lg:rounded-none lg:pt-8">
        <header className="px-1">
          <EtiquetaChip etiqueta={a.etiqueta} />
          <h1 className="mt-3 text-title-1 font-bold lg:text-[2.25rem] lg:leading-tight">
            {nombreCorto(c.organismo, c.comuna)} necesita {queNecesita(a)}
          </h1>
          <p className="mt-1.5 text-body text-label-2">
            {cierre} · <span className="font-medium">{textoDias(a.diasAlCierre).toLowerCase()}</span>
          </p>
        </header>

        <div className="mt-6 space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-8 lg:space-y-0">
          <div className="space-y-4 lg:sticky lg:top-8">
            <Decision a={a} />
            <div className="hidden lg:block">{accion}</div>
          </div>
          <div className="space-y-8">
            <Productos a={a} />
            <MasDatos a={a} />
          </div>
        </div>
      </div>

      {/* Acción fija abajo (celular) */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[560px] px-4 pb-[max(var(--safe-bottom),14px)] lg:hidden">
        <div className="vidrio-liquido rounded-[30px] p-2">{accion}</div>
      </div>
    </main>
  );
}

/** Lo único que hay que mirar para decidir: plata, productos, precio y plazo. */
function Decision({ a }: { a: Analisis }) {
  const ref = a.totalReferencia;
  const mio = ref !== null ? a.miTotalComparable : a.miTotal;
  const maximo = Math.max(mio, ref ?? 0) || 1;
  return (
    <section className="rounded-card bg-card p-5 lg:p-6" aria-label="Resumen para decidir">
      <p className="text-footnote text-label-2">Podrías vender</p>
      <p className="whitespace-nowrap text-[2.25rem] font-bold leading-tight tracking-[-0.03em] num">{clpCorto(a.miTotal)}</p>
      <div className="mt-0.5 flex flex-wrap items-center gap-2">
        <span className="text-footnote text-label-2">sin IVA</span>
        <DatoEjemplo />
      </div>

      <ul className="mt-5 space-y-3">
        {a.criterios.map((cr) => (
          <Senal key={cr.texto} c={cr} />
        ))}
      </ul>

      {ref !== null && (
        <div className="mt-5 space-y-2.5 border-t border-separator pt-4">
          <Barra texto="Tú" monto={mio} ancho={mio / maximo} color={a.diferenciaPct! <= 0 ? "bg-ok" : "bg-warn"} />
          <Barra texto="Estado" monto={ref} ancho={ref / maximo} color="bg-label-3" />
        </div>
      )}
    </section>
  );
}

function Senal({ c }: { c: Criterio }) {
  const estilo = c.ok === null ? "bg-gray-soft text-label-2" : c.ok ? "bg-ok text-white" : "bg-warn text-white";
  const Icono = c.ok === null ? Minus : c.ok ? Check : X;
  return (
    <li className="flex items-center gap-3">
      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", estilo)}>
        <Icono className="size-3.5" strokeWidth={3} aria-label={c.ok === null ? "Sin datos" : c.ok ? "Bien" : "Ojo"} />
      </span>
      <span className={cn("text-callout", c.ok === null && "text-label-2")}>{c.texto}</span>
    </li>
  );
}

function Barra({ texto, monto, ancho, color }: { texto: string; monto: number; ancho: number; color: string }) {
  return (
    <div className="grid grid-cols-[56px_1fr_auto] items-center gap-3">
      <span className="text-footnote text-label-2">{texto}</span>
      <span className="h-2 overflow-hidden rounded-full bg-fill">
        <span className={cn("crecer block h-full rounded-full", color)} style={{ width: `${Math.max(ancho * 100, 4)}%` }} />
      </span>
      <span className="text-subhead font-semibold num">{clpCorto(monto)}</span>
    </div>
  );
}

const ESTADO: Record<LineaCruce["estado"], { texto: string; clase: string }> = {
  cubre: { texto: "Lo tienes", clase: "bg-ok-soft text-ok-ink" },
  parecido: { texto: "Parecido", clase: "bg-tint-soft text-tint" },
  stock_corto: { texto: "Te falta stock", clase: "bg-warn-soft text-warn-ink" },
  no_cubre: { texto: "No lo tienes", clase: "bg-gray-soft text-label-2" },
};

function Productos({ a }: { a: Analisis }) {
  const lineas = [...a.lineas].sort((x, y) => Number(x.estado === "no_cubre") - Number(y.estado === "no_cubre"));
  return (
    <section aria-labelledby="productos">
      <div className="flex items-baseline justify-between px-1">
        <h2 id="productos" className="text-title-3 font-bold">
          Productos
        </h2>
        <span className="text-subhead text-label-2 num">
          tienes {a.cubiertos} de {a.total}
        </span>
      </div>
      <ul className="group-list mt-3">
        {lineas.map((l, i) => {
          const e = ESTADO[l.estado];
          return (
            <li key={l.item.correlativo} className="flex items-start gap-3 px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className={cn("text-headline font-semibold", l.estado === "no_cubre" && "font-medium text-label-2")}>
                  {l.item.nombreProducto || l.item.descripcion}
                </p>
                <p className="text-subhead text-label-2 num">
                  {numero(l.item.cantidad)} {unidadPlural(l.item.unidad, l.item.cantidad)}
                  {l.producto && l.estado !== "cubre" && ` · ${l.producto.nombre}`}
                </p>
                <span
                  style={{ "--i": i } as React.CSSProperties}
                  className={cn("marcar mt-1.5 inline-flex rounded-full px-2 py-0.5 text-caption font-semibold", e.clase)}
                >
                  {e.texto}
                </span>
              </div>
              {l.subtotal !== null && (
                <div className="shrink-0 text-right num">
                  <p className="text-headline font-semibold">{clp(l.subtotal)}</p>
                  <p className="text-footnote text-label-2">{clp(l.producto!.precio_neto)} c/u</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Datos administrativos: plegados, se abren si se necesitan. */
function MasDatos({ a }: { a: Analisis }) {
  const c = a.compra;
  const filas: [string, string][] = [
    ["Quién compra", organismoLegible(c.organismo)],
    ["Nombre de la compra", c.nombre],
    ["Código", c.codigo],
  ];
  if (c.fechaPublicacion) filas.push(["Publicada", fechaLarga(c.fechaPublicacion)]);
  if (c.montoEstimado) filas.push(["Presupuesto total de la municipalidad", clp(c.montoEstimado)]);
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-1 [&::-webkit-details-marker]:hidden">
        <span className="text-title-3 font-bold">Datos de la compra</span>
        <ChevronRight className="size-5 text-label-3 transition-transform duration-200 group-open:rotate-90" aria-hidden />
      </summary>
      <dl className="group-list mt-2">
        {filas.map(([k, v]) => (
          <div key={k} className="px-4 py-3">
            <dt className="text-footnote text-label-2">{k}</dt>
            <dd className="text-callout num">{v}</dd>
          </div>
        ))}
      </dl>
      {c.fuente === "api" ? (
        <a
          href={`https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?idlicitacion=${encodeURIComponent(c.codigo)}`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 flex min-h-11 items-center gap-1.5 px-1 text-callout font-semibold text-tint"
        >
          Ver las bases en Mercado Público <ExternalLink className="size-4" aria-hidden />
        </a>
      ) : (
        <p className="mt-2 px-1 text-footnote text-label-2">Compra de ejemplo: no existe en Mercado Público.</p>
      )}
    </details>
  );
}
