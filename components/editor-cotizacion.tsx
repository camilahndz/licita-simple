"use client";

import { medir } from "@/lib/medir";
import { Download, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { clp, IVA, numero, unidadPlural } from "@/lib/formato";
import { cn } from "@/lib/utils";
import type { DatosPdf } from "./cotizacion-pdf";

export interface LineaEditable {
  id: number;
  nombre: string;
  detalle: string;
  cantidad: number;
  unidad: string;
  precio: number;
  referencia: number | null;
}

export function EditorCotizacion({
  lineas: iniciales,
  cabecera,
  bloqueo = null,
}: {
  lineas: LineaEditable[];
  cabecera: Omit<DatosPdf, "lineas" | "validezDias" | "entregaDias" | "notas">;
  /** Documento vencido que impide cotizar (SMART c del anteproyecto). null = se puede descargar. */
  bloqueo?: { nombreCorto: string } | null;
}) {
  const [lineas, setLineas] = useState(iniciales.map((l) => ({ ...l, incluir: true })));
  const [validez, setValidez] = useState(30);
  const [entrega, setEntrega] = useState(5);
  const [notas, setNotas] = useState("Despacho incluido dentro de la comuna. Productos nuevos, con garantía del fabricante.");
  const [generando, setGenerando] = useState(false);

  const neto = useMemo(() => lineas.filter((l) => l.incluir).reduce((t, l) => t + l.cantidad * l.precio, 0), [lineas]);
  const iva = neto * IVA;

  const cambiar = (id: number, cambio: Partial<(typeof lineas)[number]>) =>
    setLineas((ls) => ls.map((l) => (l.id === id ? { ...l, ...cambio } : l)));

  async function descargar() {
    if (bloqueo) return;
    setGenerando(true);
    try {
      const [{ pdf }, { CotizacionPdf }] = await Promise.all([import("@react-pdf/renderer"), import("./cotizacion-pdf")]);
      const datos: DatosPdf = {
        ...cabecera,
        validezDias: validez,
        entregaDias: entrega,
        notas,
        lineas: lineas
          .filter((l) => l.incluir)
          .map((l) => ({ nombre: l.nombre, detalle: l.detalle, cantidad: l.cantidad, unidad: unidadPlural(l.unidad, l.cantidad), precio: l.precio })),
      };
      const blob = await pdf(<CotizacionPdf d={datos} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cotizacion-${cabecera.codigo}.pdf`;
      a.click();
      medir("cotizacion_descargada", { codigo: cabecera.codigo, productos: datos.lineas.length });
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setGenerando(false);
    }
  }

  const boton = bloqueo ? (
    <Link
      href="/documentos"
      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-bad-soft px-4 text-headline font-semibold text-bad-ink transition-opacity duration-150 hover:opacity-90"
    >
      <Lock className="size-5 shrink-0" aria-hidden />
      Renueva el {bloqueo.nombreCorto} antes de cotizar
    </Link>
  ) : (
    <button
      type="button"
      onClick={descargar}
      disabled={generando || neto === 0}
      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-tint text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
    >
      {generando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Download className="size-5" aria-hidden />}
      {generando ? "Preparando PDF…" : "Descargar en PDF"}
    </button>
  );

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8 lg:space-y-0">
      <section aria-labelledby="productos">
        <h2 id="productos" className="px-1 text-title-3 font-semibold">
          Productos que vas a ofrecer
        </h2>
        <p className="mb-2 mt-0.5 px-1 text-callout text-label-2">Puedes cambiar tus precios o quitar productos antes de descargar.</p>
        <ul className="group-list">
          {lineas.map((l) => {
            const sobre = l.referencia !== null && l.precio > l.referencia;
            return (
              <li key={l.id} className={cn("px-4 py-4 transition-opacity", !l.incluir && "opacity-45")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-headline font-semibold">{l.nombre}</p>
                    <p className="text-subhead text-label-2 num">
                      {numero(l.cantidad)} {unidadPlural(l.unidad, l.cantidad)} · {l.detalle}
                    </p>
                  </div>
                  <Switch
                    checked={l.incluir}
                    onCheckedChange={(v) => cambiar(l.id, { incluir: v })}
                    aria-label={`Incluir ${l.nombre}`}
                    className="mt-1 data-[size=default]:h-[31px] data-[size=default]:w-[51px] data-checked:bg-ok [&>span]:group-data-[size=default]/switch:size-[27px]"
                  />
                </div>
                <div className="mt-3 flex items-end gap-3">
                  <label className="flex-1">
                    <span className="text-footnote text-label-2">Tu precio por unidad (sin IVA)</span>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-body text-label-2">$</span>
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={l.precio}
                        disabled={!l.incluir}
                        onChange={(e) => cambiar(l.id, { precio: Math.max(0, Number(e.target.value) || 0) })}
                        className="h-11 rounded-xl border-0 bg-fill pl-7 text-body num"
                      />
                    </div>
                  </label>
                  <div className="pb-2.5 text-right">
                    <p className="text-footnote text-label-2">Subtotal</p>
                    <p className="text-headline font-semibold num">{clp(l.cantidad * l.precio)}</p>
                  </div>
                </div>
                {l.referencia !== null && (
                  <p className={cn("mt-2 text-footnote num", sobre ? "text-warn-ink" : "text-label-2")}>
                    El Estado suele pagar {clp(l.referencia)} por unidad{sobre ? ": estás más caro." : "."}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="space-y-6 lg:sticky lg:top-8">
      <section aria-labelledby="condiciones">
        <h2 id="condiciones" className="mb-2 px-1 text-title-3 font-semibold">
          Condiciones
        </h2>
        <div className="group-list">
          <label className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
            <span className="text-body">Validez de la oferta</span>
            <span className="flex items-center gap-2">
              <Input type="number" inputMode="numeric" min={1} value={validez} onChange={(e) => setValidez(Number(e.target.value) || 0)} className="h-10 w-20 rounded-xl border-0 bg-fill text-right text-body num" />
              <span className="text-callout text-label-2">días</span>
            </span>
          </label>
          <label className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
            <span className="text-body">Plazo de entrega</span>
            <span className="flex items-center gap-2">
              <Input type="number" inputMode="numeric" min={1} value={entrega} onChange={(e) => setEntrega(Number(e.target.value) || 0)} className="h-10 w-20 rounded-xl border-0 bg-fill text-right text-body num" />
              <span className="text-callout text-label-2">días hábiles</span>
            </span>
          </label>
          <label className="block px-4 py-3">
            <span className="text-footnote text-label-2">Notas para la municipalidad</span>
            <Textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={3} className="mt-1 rounded-xl border-0 bg-fill text-body" />
          </label>
        </div>
      </section>

      <section aria-labelledby="totales">
        <h2 id="totales" className="mb-2 px-1 text-title-3 font-semibold">
          Total de tu oferta
        </h2>
        <dl className="group-list num">
          <div className="flex justify-between px-4 py-3">
            <dt className="text-body text-label-2">Neto</dt>
            <dd className="text-body">{clp(neto)}</dd>
          </div>
          <div className="flex justify-between px-4 py-3">
            <dt className="text-body text-label-2">IVA (19%)</dt>
            <dd className="text-body">{clp(iva)}</dd>
          </div>
          <div className="flex items-baseline justify-between px-4 py-4">
            <dt className="text-headline font-semibold">Total</dt>
            <dd className="text-title-2 font-bold">{clp(neto + iva)}</dd>
          </div>
        </dl>
        <p className="mt-2 px-1 text-footnote text-label-2">El total es lo que recibirías si ganas, IVA incluido.</p>
      </section>

      <div className="hidden lg:block">{boton}</div>
      </div>

      <div className="no-print fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[560px] px-4 pb-[max(var(--safe-bottom),14px)] lg:hidden">
        <div className="glass rounded-full p-1.5">{boton}</div>
      </div>
    </div>
  );
}
