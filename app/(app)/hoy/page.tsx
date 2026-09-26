import { AlertTriangle, CheckCircle2, ChevronRight, Radar } from "lucide-react";
import Link from "next/link";
import { BuscarAhora } from "@/components/buscar-ahora";
import { FilaCompra, TarjetaDestacada } from "@/components/tarjetas-compra";
import { TituloGrande } from "@/components/titulo-grande";
import { REGLA } from "@/lib/analisis";
import { comprasDelDia, type ComprasDelDia } from "@/lib/compras";
import { cargarDocumentos, resumenHabilidad } from "@/lib/datos";
import { hoyLargo, textoDias } from "@/lib/fechas";
import { nombreCorto } from "@/lib/mapeo";
import type { Analisis, Documento } from "@/lib/tipos";
import { iniciales } from "@/lib/formato";
import { perfilActual } from "@/lib/perfil";
import { cn } from "@/lib/utils";

export default async function Hoy({ searchParams }: PageProps<"/hoy">) {
  const { ver } = await searchParams;
  const [datos, docs, perfil] = await Promise.all([
    comprasDelDia(typeof ver === "string" ? ver : undefined),
    cargarDocumentos(),
    perfilActual(),
  ]);
  const { habil, vencidos } = resumenHabilidad(docs.documentos);
  const vencido = vencidos[0] ?? null;

  // Lo que cierra hoy o mañana va aparte y arriba, para que no se pierda.
  const urgentes = datos.analisis.filter((a) => a.diasAlCierre <= 1 && a.cubiertos > 0);
  const resto = datos.analisis.filter((a) => !urgentes.includes(a));
  const destacada = resto.find((a) => a.etiqueta === "muy_buena") ?? resto[0] ?? null;
  const lista = resto.filter((a) => a !== destacada);
  const muyBuenas = lista.filter((a) => a.etiqueta === "muy_buena");
  const buenas = lista.filter((a) => a.etiqueta === "buena");
  const calma = lista.filter((a) => a.etiqueta === "con_calma");
  const bloqueo = vencido ? `Primero renueva tu ${vencido.nombre_corto}: sin eso no puedes postular.` : null;

  return (
    <main>
      <TituloGrande
        titulo="Lo de hoy"
        subtitulo={hoyLargo()}
        ejemplo={datos.vista === "ejemplo"}
        derecha={
          <Link
            href="/mi-negocio"
            aria-label="Mi negocio"
            className="grid size-11 place-items-center rounded-full bg-[#b3380a] text-callout font-bold text-white lg:hidden"
          >
            {iniciales(perfil.negocio)}
          </Link>
        }
      />

      <div className="mt-5 px-4 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="min-w-0 space-y-5 lg:space-y-6">
          {vencido && <FranjaDocumento doc={vencido} className="lg:hidden" />}
          <Resumen analisis={datos.analisis} urgentes={urgentes} destacada={destacada} />
          {datos.vista === "vivo" && <PanelEnVivo datos={datos} className="lg:hidden" />}
          <Urgentes lista={urgentes} />
          {destacada && <TarjetaDestacada a={destacada} bloqueo={bloqueo} />}
          <Seccion titulo="Otras muy buenas" lista={muyBuenas} />
          <Seccion titulo="Buenas" nota="Les falta algo para ser muy buenas." lista={buenas} />
          <Seccion titulo="Con calma" nota="Tienes pocos de los productos que piden." lista={calma} />
          {!datos.analisis.length && datos.fueraDeComunas > 0 && (
            <div className="rounded-card bg-card p-5 text-center">
              <p className="text-headline font-semibold">No hay compras en tus comunas</p>
              <p className="mt-1 text-subhead text-label-2 num">
                Hay {datos.fueraDeComunas} {datos.fueraDeComunas === 1 ? "compra" : "compras"} de tu rubro en otras comunas de la región.
              </p>
              <Link href="/mi-negocio" className="mt-3 inline-flex min-h-11 items-center text-callout font-semibold text-tint">
                Cambiar mis comunas
              </Link>
            </div>
          )}
          {datos.vista === "vivo" && !datos.analisis.length && (
            <form action="/api/vista" method="post" className="flex justify-center">
              <input type="hidden" name="ver" value="ejemplo" />
              <input type="hidden" name="volver" value="/hoy" />
              <button type="submit" className="min-h-11 text-callout font-semibold text-tint">
                Mientras tanto, ver compras de ejemplo
              </button>
            </form>
          )}
        </div>

        <aside className="hidden space-y-6 lg:sticky lg:top-8 lg:block">
          <EstadoDocumentos habil={habil} vencido={vencido} />
          {datos.vista === "vivo" && <PanelEnVivo datos={datos} />}
        </aside>
      </div>
    </main>
  );
}

/** Una sola instrucción: qué hacer primero hoy. */
function Resumen({ analisis, urgentes, destacada }: { analisis: Analisis[]; urgentes: Analisis[]; destacada: Analisis | null }) {
  if (!analisis.length) return null;
  const quien = (a: Analisis) => nombreCorto(a.compra.organismo, a.compra.comuna).replace(/^La Muni/, "la Muni");
  // Lo urgente va primero solo si tienes la mayor parte de lo que piden.
  const urgente = urgentes.find((a) => a.cobertura >= 0.8) ?? null;
  const cuando = (a: Analisis) => (a.diasAlCierre <= 0 ? "cierra hoy" : "cierra mañana");
  const tienes = (a: Analisis) => (a.cubiertos === a.total ? "tienes todo" : `tienes ${a.cubiertos} de ${a.total}`);
  let frase: string;
  if (urgente && destacada) frase = `Primero ${quien(urgente)}: ${cuando(urgente)} y ${tienes(urgente)}. Después, ${quien(destacada)}.`;
  else if (urgente) frase = `Primero ${quien(urgente)}: ${cuando(urgente)} y ${tienes(urgente)}.`;
  else if (destacada) frase = `Empieza por ${quien(destacada)}: ${destacada.etiqueta === "muy_buena" ? "es tu mejor compra de hoy" : "es la que más te conviene"}.`;
  else frase = `Hoy hay ${analisis.length} compras de tu rubro.`;
  return (
    <div className="px-1">
      <p className="text-title-3 font-semibold tracking-[-0.015em] lg:text-title-2">
        {frase.charAt(0).toUpperCase() + frase.slice(1)}
      </p>
      <details className="group mt-1">
        <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 text-subhead font-semibold text-tint [&::-webkit-details-marker]:hidden">
          ¿Cómo las ordenamos?
          <ChevronRight className="size-4 transition-transform duration-200 group-open:rotate-90" strokeWidth={2.6} aria-hidden />
        </summary>
        <ul className="mt-2 space-y-1.5 rounded-2xl bg-card px-4 py-3 text-subhead text-label-2">
          <li>
            <span className="font-semibold text-ok-ink">Muy buena:</span> tienes {Math.round(REGLA.coberturaMuyBuena * 100)}% o más de los
            productos, tu precio no pasa lo que suele pagar el Estado y quedan {REGLA.diasMinimos} días o más.
          </li>
          <li>
            <span className="font-semibold text-tint">Buena:</span> tienes al menos la mitad de los productos.
          </li>
          <li>
            <span className="font-semibold text-label">Con calma:</span> tienes pocos de los productos que piden.
          </li>
        </ul>
      </details>
    </div>
  );
}

function Seccion({ titulo, nota, lista }: { titulo: string; nota?: string; lista: Analisis[] }) {
  if (!lista.length) return null;
  return (
    <section className="pt-2">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-title-3 font-bold">{titulo}</h2>
        <span className="text-subhead text-label-2 num">{lista.length}</span>
      </div>
      {nota && <p className="px-1 text-subhead text-label-2">{nota}</p>}
      <p className="mt-3 pr-11 text-right text-caption font-medium text-label-2">Podrías vender</p>
      <div className="group-list mt-1">
        {lista.map((a) => (
          <FilaCompra key={a.compra.codigo} a={a} />
        ))}
      </div>
    </section>
  );
}

function Urgentes({ lista, className }: { lista: Analisis[]; className?: string }) {
  if (!lista.length) return null;
  return (
    <section className={className} aria-label="Cierran hoy o mañana">
      <h2 className="flex items-center gap-2 px-1 text-title-3 font-bold">
        <span className={cn("size-2.5 rounded-full", lista.some((a) => a.diasAlCierre <= 0) ? "bg-bad" : "bg-warn")} aria-hidden />
        Cierran hoy o mañana
      </h2>
      <p className="mt-2 pr-11 text-right text-caption font-medium text-label-2">Podrías vender</p>
      <div className="group-list mt-1">
        {lista.map((a) => (
          <FilaCompra key={a.compra.codigo} a={a} />
        ))}
      </div>
    </section>
  );
}

function FranjaDocumento({ doc, className }: { doc: Documento; className?: string }) {
  return (
    <Link
      href={`/documentos#${doc.id}`}
      aria-label={`No puedes postular: tu ${doc.nombre_corto} está vencido. Ver cómo renovarlo.`}
      className={cn("flex min-h-11 items-center gap-2.5 rounded-2xl bg-bad-soft px-4 py-2", className)}
    >
      <AlertTriangle className="size-[18px] shrink-0 text-bad-ink" strokeWidth={2.2} aria-hidden />
      <span className="flex-1 truncate text-subhead font-medium text-bad-ink">
        No puedes postular: <span className="font-semibold">{doc.nombre_corto.replace(/^certificado /, "")} vencido</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-bad-ink" strokeWidth={2.6} aria-hidden />
    </Link>
  );
}

function EstadoDocumentos({ habil, vencido }: { habil: boolean; vencido: Documento | null }) {
  return (
    <section className={cn("rounded-card p-5", habil ? "bg-ok-soft" : "bg-bad-soft")}>
      <div className="flex items-center gap-3">
        {habil ? (
          <CheckCircle2 className="size-7 text-ok-ink" strokeWidth={2.2} aria-hidden />
        ) : (
          <AlertTriangle className="size-7 text-bad-ink" strokeWidth={2.2} aria-hidden />
        )}
        <p className={cn("text-headline font-bold", habil ? "text-ok-ink" : "text-bad-ink")}>
          {habil ? "Puedes postular" : "Todavía no puedes postular"}
        </p>
      </div>
      <p className="mt-2 text-subhead text-label">
        {vencido
          ? `Tu ${vencido.nombre_corto} ${textoDias(vencido.diasRestantes).toLowerCase()}.`
          : "Tus papeles están al día."}
      </p>
      <Link
        href={vencido ? `/documentos#${vencido.id}` : "/documentos"}
        className={cn(
          "mt-4 inline-flex min-h-10 items-center rounded-full px-4 text-subhead font-semibold transition-opacity hover:opacity-90",
          habil ? "bg-card text-ok-ink" : "bg-bad text-white",
        )}
      >
        {vencido ? "Renovar" : "Ver documentos"}
      </Link>
    </section>
  );
}

function PanelEnVivo({ datos, className }: { datos: ComprasDelDia; className?: string }) {
  const r = datos.resumenBusqueda;
  const cuando = datos.actualizado
    ? new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "long", hour: "2-digit", minute: "2-digit" }).format(
        new Date(datos.actualizado),
      )
    : null;
  const n = (x: number) => x.toLocaleString("es-CL");
  return (
    <section className={cn("rounded-card bg-card p-5", className)}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-tint text-white">
          <Radar className="size-[22px]" aria-hidden />
        </span>
        <div>
          <p className="text-headline font-semibold">Compras reales</p>
          <p className="text-subhead text-label-2">{cuando ? `Buscamos por última vez el ${cuando}` : "Todavía no hemos buscado"}</p>
        </div>
      </div>
      {r ? (
        <p className="mt-3 text-subhead text-label-2 num">
          Las 15 municipalidades de la región tienen {n(r.activasEnMunicipios)} compras abiertas. Ya miramos {n(r.detallesRevisados)} y{" "}
          <span className="font-semibold text-label">
            {datos.analisis.length
              ? `${datos.analisis.length} ${datos.analisis.length === 1 ? "es de tu rubro" : "son de tu rubro"}`
              : "ninguna es de tu rubro por ahora"}
          </span>
          .{r.pendientes > 0 && ` Las otras ${n(r.pendientes)} las miramos en la próxima búsqueda.`}
        </p>
      ) : (
        datos.hayTicket && (
          <p className="mt-3 text-subhead text-label-2">
            Miraremos las compras abiertas de las 15 municipalidades de la Región de Coquimbo y te mostraremos las de tu rubro.
          </p>
        )
      )}
      {datos.aviso && <p className="mt-3 text-subhead font-medium text-warn-ink">{datos.aviso}</p>}
      {datos.hayTicket && (
        <div className="mt-4">
          <BuscarAhora texto={r ? "Buscar compras nuevas" : "Buscar compras ahora"} />
        </div>
      )}
    </section>
  );
}
