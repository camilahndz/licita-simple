import { connection } from "next/server";
import { CalendarPlus, Check, Clock, MapPin, X } from "lucide-react";
import { FechaDocumento } from "@/components/fecha-documento";
import { DatoEjemplo } from "@/components/marcas";
import { TituloGrande } from "@/components/titulo-grande";
import { cargarDocumentos, resumenHabilidad } from "@/lib/datos";
import { perfilActual } from "@/lib/perfil";
import { fechaLarga } from "@/lib/fechas";
import type { Documento } from "@/lib/tipos";
import { cn } from "@/lib/utils";

export const metadata = { title: "Mis documentos · Licita Simple" };

const ESTADO = {
  vigente: { texto: "Al día", Icono: Check, circulo: "bg-ok text-white", chip: "bg-ok-soft text-ok-ink" },
  por_vencer: { texto: "Por vencer", Icono: Clock, circulo: "bg-warn text-white", chip: "bg-warn-soft text-warn-ink" },
  vencido: { texto: "Vencido", Icono: X, circulo: "bg-bad text-white", chip: "bg-bad-soft text-bad-ink" },
  sin_fecha: { texto: "Falta la fecha", Icono: CalendarPlus, circulo: "bg-fill-strong text-label-2", chip: "bg-fill text-label-2" },
} as const;

function frase(d: Documento) {
  if (d.vence === null || d.diasRestantes === null) return "Anota cuándo vence y te avisamos 30 días antes.";
  if (d.estado === "vencido") return `Venció el ${fechaLarga(d.vence)}, hace ${-d.diasRestantes} ${d.diasRestantes === -1 ? "día" : "días"}.`;
  if (d.diasRestantes === 0) return "Vence hoy.";
  return `Vence el ${fechaLarga(d.vence)}. Quedan ${d.diasRestantes} ${d.diasRestantes === 1 ? "día" : "días"}.`;
}

export default async function Documentos() {
  await connection(); // se calcula en cada visita: las fechas dependen de hoy
  const [{ documentos, conCuenta }, perfil] = await Promise.all([cargarDocumentos(), perfilActual()]);
  const { habil, vencidos, porVencer, sinFecha } = resumenHabilidad(documentos);
  const orden = { vencido: 0, por_vencer: 1, sin_fecha: 2, vigente: 3 };
  const lista = [...documentos].sort(
    (a, b) => orden[a.estado] - orden[b.estado] || (a.diasRestantes ?? 0) - (b.diasRestantes ?? 0),
  );

  return (
    <main>
      <TituloGrande titulo="Mis documentos" subtitulo={perfil.negocio} ejemplo={!conCuenta} />

      <div className="mt-5 space-y-6 px-4 lg:mt-8 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
        <div className="space-y-6 lg:sticky lg:top-8">
        {/* Veredicto */}
        <section
          className={cn("rounded-card p-6 text-center", habil ? "bg-ok-soft" : "bg-bad-soft")}
          aria-live="polite"
        >
          <span
            className={cn(
              "mx-auto grid size-16 place-items-center rounded-full text-white shadow-[0_6px_18px_-6px_currentColor]",
              habil ? "bg-ok" : "bg-bad",
            )}
          >
            {habil ? <Check className="size-9" strokeWidth={3} aria-hidden /> : <X className="size-9" strokeWidth={3} aria-hidden />}
          </span>
          <h2 className={cn("mt-4 text-title-1 font-bold tracking-[-0.02em]", habil ? "text-ok-ink" : "text-bad-ink")}>
            {habil ? "Estás hábil para postular" : "No estás hábil para postular"}
          </h2>
          <p className="mx-auto mt-2 max-w-[34ch] text-body text-label">
            {habil
              ? porVencer.length
                ? `Tus papeles están al día, pero ${porVencer.length === 1 ? "uno vence pronto" : `${porVencer.length} vencen pronto`}.`
                : sinFecha.length
                  ? `Te ${sinFecha.length === 1 ? "falta anotar la fecha de 1 documento" : `faltan las fechas de ${sinFecha.length} documentos`}.`
                  : "Todos tus papeles están al día."
              : `Renueva tu ${vencidos.map((d) => d.nombre_corto).join(" y ")} y quedas al día.`}
          </p>
          {!habil && (
            <a
              href={`#${vencidos[0].id}`}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-bad px-5 text-headline font-semibold text-white"
            >
              Cómo renovarlo
            </a>
          )}
        </section>

        </div>

        {/* Semáforo */}
        <section aria-labelledby="lista-docs">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 id="lista-docs" className="text-title-3 font-semibold">
              Registro de Proveedores
            </h2>
            {!conCuenta && <DatoEjemplo />}
          </div>
          <ul className="group-list">
            {lista.map((d) => {
              const e = ESTADO[d.estado];
              return (
                <li key={d.id} id={d.id} className="scroll-mt-24 px-4 py-4">
                  <div className="flex items-start gap-3.5">
                    <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-full", e.circulo)}>
                      <e.Icono className="size-[18px]" strokeWidth={2.8} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-headline font-semibold">{d.nombre}</p>
                        <span className={cn("rounded-full px-2 py-0.5 text-footnote font-semibold", e.chip)}>{e.texto}</span>
                      </div>
                      <p className={cn("mt-1 text-callout num", d.estado === "vigente" ? "text-label-2" : "font-medium text-label")}>
                        {frase(d)}
                      </p>
                      <p className="mt-2 text-subhead text-label-2">{d.para_que_sirve}</p>
                      {conCuenta && <FechaDocumento docId={d.id} nombre={d.nombre_corto} vence={d.vence} />}
                      {(d.estado === "vencido" || d.estado === "por_vencer") && (
                        <p className="mt-2 flex items-start gap-1.5 text-subhead text-label">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-tint" aria-hidden />
                          <span>Se renueva en: {d.donde_se_renueva}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

      </div>
    </main>
  );
}
