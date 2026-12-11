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
  const enVivo = datos.vista === "vivo";
  // En vivo y sin compras de tu rubro: la explicación va al centro (no en la columna lateral).
  const vivoSinCompras = enVivo && !datos.analisis.length && datos.fueraDeComunas === 0;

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
          {enVivo && !vivoSinCompras && <PanelEnVivo datos={datos} className="lg:hidden" />}
          {vivoSinCompras && <EstadoEnVivo datos={datos} rubro={perfil.datosRubro.nombre} />}
          <Urgentes lista={urgentes} />
          {destacada && <TarjetaDestacada a={destacada} bloqueo={bloqueo} />}
          <Seccion titulo="Otras muy buenas" lista={muyBuenas} />
          <Seccion titulo="Buenas" nota="Les falta algo para ser muy buenas." lista={buenas} />
          <Seccion titulo="Con calma" nota="Tienes pocos de los productos que piden." lista={calma} />
          {datos.analisis.length > 0 && <ComoOrdenamos />}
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
          {enVivo && datos.fueraDeComunas > 0 && !datos.analisis.length && <VerEjemplo />}
        </div>

        <aside className="hidden space-y-6 lg:sticky lg:top-8 lg:block">
          <EstadoDocumentos habil={habil} vencido={vencido} />
          {enVivo && !vivoSinCompras && <PanelEnVivo datos={datos} />}
        </aside>
      </div>
    </main>
  );
}

/** Una sola instrucción: qué hacer primero hoy. */
function Resumen({ analisis, urgentes, destacada }: { analisis: Analisis[]; urgentes: Analisis[]; destacada: Analisis | null }) {
  if (!analisis.length) return null;
  const quien = (a: Analisis) => nombreCorto(a.compra.organismo, a.compra.comuna).replace(/^La Municipalidad/, "la Municipalidad");
  // Lo urgente va primero solo si tienes la mayor parte de lo que piden.
  const urgente = urgentes.find((a) => a.cobertura >= 0.8) ?? null;
  const cuando = (a: Analisis) => (a.diasAlCierre <= 0 ? "cierra hoy" : "cierra mañana");
  let frase: string;
  if (urgente) frase = `Empieza por ${quien(urgente)}: ${cuando(urgente)}.`;
  else if (destacada) frase = `Empieza por ${quien(destacada)}: ${destacada.etiqueta === "muy_buena" ? "es tu mejor compra de hoy" : "es la que más te conviene"}.`;
  else frase = `Hoy hay ${analisis.length} compras de tu rubro.`;
  return <p className="px-1 text-title-3 text-label-2">{frase}</p>;
}

/** Al final de la lista: cómo se decide "Muy buena", "Buena" y "Con calma". */
function ComoOrdenamos() {
  return (
    <div className="px-1 pt-2">
      <details className="group">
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
      <CabeceraLista titulo={titulo} cantidad={lista.length} />
      {nota && <p className="px-1 text-subhead text-label-2">{nota}</p>}
      <div className="group-list mt-3">
        {lista.map((a) => (
          <FilaCompra key={a.compra.codigo} a={a} />
        ))}
      </div>
    </section>
  );
}

/** Título de la lista y, alineado con los montos, qué significan. */
function CabeceraLista({ titulo, cantidad }: { titulo: string; cantidad?: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3 pl-1 pr-11">
      <h2 className="text-title-3 font-semibold">
        {titulo}
        {cantidad !== undefined && <span className="ml-2 font-normal text-label-2 num">{cantidad}</span>}
      </h2>
      <span className="shrink-0 text-caption text-label-2">Podrías vender</span>
    </div>
  );
}

function Urgentes({ lista, className }: { lista: Analisis[]; className?: string }) {
  if (!lista.length) return null;
  return (
    <section className={className} aria-label="Cierran hoy o mañana">
      <CabeceraLista titulo="Cierran hoy o mañana" />
      <div className="group-list mt-3">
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
    <section className="rounded-card bg-card p-5 shadow-[var(--card-shadow)]">
      <div className="flex items-center gap-3">
        {habil ? (
          <CheckCircle2 className="size-6 shrink-0 text-ok" strokeWidth={2.2} aria-hidden />
        ) : (
          <AlertTriangle className="size-6 shrink-0 text-bad" strokeWidth={2.2} aria-hidden />
        )}
        <p className="text-headline font-semibold">
          {habil ? "Puedes postular" : "Todavía no puedes postular"}
        </p>
      </div>
      <p className="mt-1.5 text-subhead text-label-2">
        {vencido
          ? `Tu ${vencido.nombre_corto} ${textoDias(vencido.diasRestantes ?? 0).toLowerCase()}.`
          : "Tus papeles están al día."}
      </p>
      <Link
        href={vencido ? `/documentos#${vencido.id}` : "/documentos"}
        className={cn(
          "mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-subhead font-medium transition-colors duration-200",
          habil ? "bg-fill text-tint hover:bg-fill-strong" : "bg-tint text-white hover:bg-[color-mix(in_srgb,var(--tint)_86%,black)]",
        )}
      >
        {vencido ? "Renovar" : "Ver documentos"}
      </Link>
    </section>
  );
}

function PanelEnVivo({ datos, className }: { datos: ComprasDelDia; className?: string }) {
  const r = datos.resumenBusqueda;
  const cuando = datos.actualizado ? fechaBusqueda(datos.actualizado) : null;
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
          <BuscarAhora texto={textoBoton(r)} />
        </div>
      )}
    </section>
  );
}

const n = (x: number) => x.toLocaleString("es-CL");

const fechaBusqueda = (iso: string) =>
  new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const textoBoton = (r: ComprasDelDia["resumenBusqueda"]) => (!r ? "Buscar compras ahora" : r.pendientes > 0 ? "Seguir buscando" : "Buscar compras nuevas");

function VerEjemplo() {
  return (
    <form action="/api/vista" method="post" className="flex justify-center">
      <input type="hidden" name="ver" value="ejemplo" />
      <input type="hidden" name="volver" value="/hoy" />
      <button type="submit" className="min-h-11 text-callout font-semibold text-tint">
        Mientras tanto, ver compras de ejemplo
      </button>
    </form>
  );
}

/** En vivo y sin compras de tu rubro: dice qué se revisó, qué falta y qué hacer. */
function EstadoEnVivo({ datos, rubro }: { datos: ComprasDelDia; rubro: string }) {
  const r = datos.resumenBusqueda;
  const titulo = !r
    ? "Todavía no buscamos compras reales"
    : r.pendientes > 0
      ? `Llevamos ${n(r.detallesRevisados)} de ${n(r.activasEnMunicipios)} compras revisadas`
      : `Revisamos las ${n(r.activasEnMunicipios)} compras abiertas`;
  const texto = !r
    ? "Revisamos las compras abiertas de las 15 municipalidades de la Región de Coquimbo y te mostramos las de tu rubro. La primera vez tarda unos 10 minutos."
    : `Ninguna es de ${rubro.toLowerCase()} por ahora.` +
      (r.pendientes > 0 ? ` Faltan ${n(r.pendientes)}: sigue buscando para revisarlas.` : " Cada mañana volvemos a buscar solos.");
  return (
    <section className="rounded-card bg-card p-6 shadow-[var(--card-shadow)] lg:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-tint text-white">
          <Radar className="size-[22px]" aria-hidden />
        </span>
        <h2 className="text-title-3 font-semibold">{titulo}</h2>
      </div>
      <p className="mt-3 text-body text-label-2">{texto}</p>
      {datos.actualizado && <p className="mt-2 text-subhead text-label-2">Última búsqueda: {fechaBusqueda(datos.actualizado)}.</p>}
      {datos.aviso && <p className="mt-3 text-subhead font-medium text-warn-ink">{datos.aviso}</p>}
      {datos.hayTicket && (
        <div className="mt-5 max-w-sm">
          <BuscarAhora texto={textoBoton(r)} />
        </div>
      )}
      <div className="mt-3 flex max-w-sm justify-center">
        <VerEjemplo />
      </div>
    </section>
  );
}
