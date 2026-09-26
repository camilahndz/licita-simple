import { ArrowRight, Check, ChevronDown, ChevronRight, Download, PaintRoller, Radar, X } from "lucide-react";
import Link from "next/link";
import { Foto } from "@/components/foto";
import { DemoAnimada } from "@/components/landing/demo-animada";
import { MapaRadar } from "@/components/landing/mapa-radar";
import { DatoEjemplo } from "@/components/marcas";
import { FOTOS } from "@/lib/imagenes";
import { haySesion } from "@/lib/perfil";
import { LISTA_RUBROS } from "@/lib/rubros";

export const metadata = {
  title: "Licita Simple · Del aviso a la cotización lista",
  description: "Encuentra las compras de tu municipalidad, crúzalas con tu inventario y deja la cotización armada.",
};

const FOTO_RUBRO = { ferreteria: FOTOS.ferreteria, libreria: FOTOS.oficina, aseo: FOTOS.aseo } as const;

export default async function Inicio() {
  const conSesion = await haySesion();
  const entrar = conSesion ? "/hoy" : "/entrar";

  return (
    <div className="bg-grouped">
      {/* ============ Portada: el producto mismo ============ */}
      <section className="relative isolate overflow-hidden">
        <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-6 pt-[calc(var(--safe-top)+20px)]">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Licita Simple, inicio">
            <span className="grid size-9 place-items-center rounded-[10px] bg-tint text-white">
              <Radar className="size-5" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-headline font-bold tracking-[-0.02em]">Licita Simple</span>
          </Link>
          <nav aria-label="Secciones" className="hidden items-center gap-8 text-callout text-label-2 md:flex">
            <a href="#como-funciona" className="hover:text-label">
              Cómo funciona
            </a>
            <a href="#rubros" className="hover:text-label">
              Rubros
            </a>
            <a href="#preguntas" className="hover:text-label">
              Preguntas
            </a>
          </nav>
          <Link href={entrar} className="flex min-h-10 items-center gap-1 rounded-full bg-card px-4 text-subhead font-semibold text-tint shadow-[0_1px_2px_rgb(0_0_0/0.06)] hover:bg-fill">
            {conSesion ? "Ir a mi panel" : "Entrar"}
            <ChevronRight className="size-4" strokeWidth={2.6} aria-hidden />
          </Link>
        </header>

        <div className="mx-auto grid max-w-[1200px] items-center gap-16 px-6 pb-28 pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-36 lg:pt-24">
          <div>
            <h1 className="max-w-[12ch] text-[clamp(3rem,7.5vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              <span className="revela block">Del aviso a la</span>
              <span className="revela block text-tint [animation-delay:90ms]">cotización lista.</span>
            </h1>
            <p className="revela mt-7 max-w-[34ch] text-title-3 font-normal leading-snug text-label-2 [animation-delay:180ms] lg:text-title-2">
              Encontramos las compras de tu municipalidad, las cruzamos con tu inventario y te dejamos la cotización armada.
            </p>
            <div className="revela mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 [animation-delay:260ms]">
              <Link
                href={entrar}
                className="group flex min-h-12 items-center gap-2 rounded-full bg-tint px-6 text-headline font-semibold text-white transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                Probar la demo
                <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <a href="#como-funciona" className="group flex min-h-11 items-center gap-2 border-b border-label/40 pb-1 text-body font-medium hover:border-label">
                Cómo funciona
                <ChevronDown className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" strokeWidth={2.6} aria-hidden />
              </a>
            </div>
          </div>

          <div className="relative isolate">
            {/* El mapa vive solo detrás de la demostración: nunca toca el texto */}
            <MapaRadar className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[135%] -translate-x-1/2 -translate-y-[48%] [mask-image:radial-gradient(closest-side,black_62%,transparent)]" />
            <DemoAnimada />
            <DatoEjemplo className="mt-5 lg:ml-auto lg:block lg:w-fit" />
          </div>
        </div>
      </section>

      {/* ============ De dónde salen los datos ============ */}
      <div className="border-b border-separator bg-card">
        <ul className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-6 text-subhead text-label-2 md:justify-between">
          <li>
            <span className="font-semibold text-label">Datos oficiales</span> de Mercado Público
          </li>
          <li>
            <span className="font-semibold text-label">15 municipalidades</span> de la Región de Coquimbo
          </li>
          <li>
            <span className="font-semibold text-label">Licitaciones</span> hoy, Compra Ágil pronto
          </li>
        </ul>
      </div>

      {/* ============ Mensaje central ============ */}
      <section className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 md:grid-cols-2 md:gap-16 lg:py-32">
        <h2 className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
          Tu próxima venta al Estado ya está publicada.
        </h2>
        <div className="md:border-t md:border-separator md:pt-8">
          <p className="text-title-3 font-normal leading-snug text-label">
            Las alertas te avisan que existe una compra. Licita Simple te dice si te conviene y te deja lista la oferta.
          </p>
          <ul className="mt-8 space-y-5">
            {[
              "Te muestra primero lo que cierra pronto y lo que más te conviene.",
              "Cruza cada compra con tu lista de precios y tu stock.",
              "Arma la cotización y te avisa si un papel está vencido.",
            ].map((t) => (
              <li key={t} className="flex gap-4 text-body text-label-2">
                <ArrowRight className="mt-1 size-5 shrink-0 text-tint" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ Cómo funciona ============ */}
      <section id="como-funciona" className="scroll-mt-8 bg-card py-24 lg:py-32">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.03em]">Cómo funciona</h2>
          <p className="mt-2 max-w-[48ch] text-title-3 font-normal text-label-2">Tres pasos, todos en la misma pantalla.</p>

          <ol className="mt-14 grid gap-6 lg:grid-cols-3">
            <Paso titulo="Detecta" texto="Revisamos cada día las compras de las municipalidades y te mostramos las de tu rubro.">
              <div className="flex items-center gap-3.5 rounded-2xl bg-card px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <span className="grid size-10 place-items-center rounded-[11px] bg-[#ff9500] text-white">
                  <PaintRoller className="size-[22px]" strokeWidth={2} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-headline font-semibold">La Higuera</p>
                    <p className="text-headline font-semibold num">$625 mil</p>
                  </div>
                  <p className="truncate text-subhead text-label-2">Necesita 25 galones de anticorrosivo</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-footnote font-semibold text-bad-ink">
                    <span className="size-2 rounded-full bg-bad" aria-hidden />
                    Cierra hoy
                  </p>
                </div>
              </div>
            </Paso>
            <Paso titulo="Cruza" texto="Comparamos lo que piden con tus productos, tu stock y lo que suele pagar el Estado.">
              <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <p className="text-footnote text-label-2">Tienes</p>
                <p className="text-title-2 font-bold num">4 de 5 productos</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {["Látex", "Esmalte", "Rodillos", "Brochas"].map((p) => (
                    <li key={p} className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-footnote font-medium text-ok-ink">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      {p}
                    </li>
                  ))}
                  <li className="inline-flex items-center gap-1 rounded-full bg-gray-soft px-2.5 py-1 text-footnote font-medium text-label-2">
                    <X className="size-3.5" strokeWidth={2.6} aria-hidden />
                    <span className="line-through">Carretillas</span>
                  </li>
                </ul>
              </div>
            </Paso>
            <Paso titulo="Cotiza" texto="La oferta sale armada con tus precios. La ajustas y la descargas en PDF.">
              <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <div className="flex items-baseline justify-between">
                  <p className="text-body text-label-2">Total con IVA</p>
                  <p className="text-title-2 font-bold num">$1.899.835</p>
                </div>
                <span className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-tint text-callout font-semibold text-white">
                  <Download className="size-4" aria-hidden />
                  Descargar en PDF
                </span>
              </div>
            </Paso>
          </ol>
          <DatoEjemplo className="mt-6" />
        </div>
      </section>

      {/* ============ Rubros ============ */}
      <section id="rubros" className="mx-auto max-w-[1200px] scroll-mt-8 px-6 py-24 lg:py-32">
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.03em]">Para tu rubro</h2>
        <p className="mt-2 max-w-[48ch] text-title-3 font-normal text-label-2">
          Cada rubro busca sus propios productos en las compras públicas. Partimos con estos tres.
        </p>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LISTA_RUBROS.map((r) => (
            <li key={r.id} className="group overflow-hidden rounded-card bg-card shadow-[var(--card-shadow)]">
              <div className="relative h-40 overflow-hidden">
                <Foto
                  src={FOTO_RUBRO[r.id].src}
                  alt={FOTO_RUBRO[r.id].alt}
                  className="absolute inset-0 size-full transition-transform duration-700 ease-[var(--ease-ios)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5">
                <p className="text-headline font-semibold">{r.nombre}</p>
                <p className="mt-1 text-subhead text-label-2">{r.descripcion}</p>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-end rounded-card border border-dashed border-separator p-5">
            <p className="text-headline font-semibold text-label-2">Más rubros pronto</p>
            <p className="mt-1 text-subhead text-label-2">Computación, alimentos, mobiliario…</p>
          </li>
        </ul>
      </section>

      {/* ============ Preguntas ============ */}
      <section id="preguntas" className="scroll-mt-8 bg-card py-24 lg:py-32">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.03em]">Preguntas</h2>
          <div className="group-list bg-grouped">
            {[
              ["¿De dónde salen las compras?", "De la API oficial de Mercado Público (ChileCompra). Revisamos las compras abiertas de las 15 municipalidades de la Región de Coquimbo."],
              ["¿Necesito saber de licitaciones?", "No. Cada número viene con una frase que lo explica y la app te dice por dónde empezar."],
              ["¿Qué pasa con mis documentos?", "Te mostramos cuáles están al día, cuáles vencen pronto y cuáles debes renovar antes de ofertar."],
              ["¿Es un producto terminado?", "No: es un prototipo universitario. Todo dato inventado está marcado como «Dato de ejemplo»."],
            ].map(([p, r]) => (
              <details key={p} className="group/p px-5 py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-headline font-semibold [&::-webkit-details-marker]:hidden">
                  {p}
                  <ChevronDown className="size-5 shrink-0 text-label-3 transition-transform duration-200 group-open/p:rotate-180" aria-hidden />
                </summary>
                <p className="pb-4 text-body text-label-2">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Cierre ============ */}
      <section className="bg-[#1d1d1f] text-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-8 px-6 py-24 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-[16ch] text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            Mira cómo se ve con las compras de hoy.
          </h2>
          <Link
            href={entrar}
            className="group flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-headline font-semibold text-[#1d1d1f] transition-transform duration-200 hover:scale-[1.02]"
          >
            Probar la demo
            <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-8 text-footnote text-label-2">
        <p>Licita Simple · Prototipo universitario · Organización Digital</p>
        <p>Fotos: Unsplash</p>
      </footer>
    </div>
  );
}

function Paso({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col rounded-card bg-grouped p-6">
      <div className="mb-8 flex-1">{children}</div>
      <p className="text-title-3 font-bold">{titulo}</p>
      <p className="mt-1 text-body text-label-2">{texto}</p>
    </li>
  );
}
