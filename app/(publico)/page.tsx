import { Check, ChevronDown, ChevronRight, FileText, PaintRoller, Radar, X } from "lucide-react";
import Link from "next/link";
import { Foto } from "@/components/foto";
import { DemoAnimada } from "@/components/landing/demo-animada";
import { DatoEjemplo } from "@/components/marcas";
import { FOTOS } from "@/lib/imagenes";
import { haySesion } from "@/lib/perfil";
import { LISTA_RUBROS } from "@/lib/rubros";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Licita Simple · Busca compras municipales y arma tu cotización",
  description:
    "Para pymes de la Región de Coquimbo: encuentra lo que compran las municipalidades, revisa si te conviene y descarga tu cotización en PDF.",
};

const FOTO_RUBRO = { ferreteria: FOTOS.ferreteria, libreria: FOTOS.oficina, aseo: FOTOS.aseo } as const;

/** Un solo nombre para la acción principal en toda la portada. */
const ACCION = "Ver las compras de hoy";

const PREGUNTAS = [
  [
    "¿De dónde salen las compras?",
    "De Mercado Público, el sitio oficial donde el Estado publica lo que compra. Revisamos las compras abiertas de las 15 municipalidades de la Región de Coquimbo.",
  ],
  [
    "¿Necesito saber de licitaciones?",
    "No. Una licitación es cuando la municipalidad publica lo que necesita comprar y las empresas mandan su precio. La app te explica cada número y te dice por dónde empezar.",
  ],
  [
    "¿Y la Compra Ágil?",
    "Son compras más chicas que la municipalidad cierra en 1 día hábil. Todavía no las mostramos; vienen pronto.",
  ],
  [
    "¿Qué pasa con mis documentos?",
    "Te mostramos cuáles están al día y cuáles vencen pronto, como el certificado de deuda fiscal. Así no quedas fuera por un documento vencido.",
  ],
  [
    "¿Tiene costo?",
    "No. Licita Simple es un prototipo universitario, no un servicio pagado. Todo dato inventado está marcado como «Dato de ejemplo».",
  ],
] as const;

export default async function Inicio() {
  const conSesion = await haySesion();
  const destino = conSesion ? "/hoy" : "/entrar";

  return (
    <div className="portada bg-grouped">
      {/* ============ Encabezado ============ */}
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-6 pt-[calc(var(--safe-top)+16px)]">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Licita Simple, inicio">
          <span className="grid size-9 place-items-center rounded-[10px] bg-tint text-white">
            <Radar className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          <span className="text-headline font-semibold">Licita Simple</span>
        </Link>
        <nav aria-label="Secciones" className="hidden items-center gap-8 text-subhead text-label-2 md:flex">
          <a href="#como-funciona" className="transition-colors duration-200 hover:text-label">
            Cómo funciona
          </a>
          <a href="#rubros" className="transition-colors duration-200 hover:text-label">
            Rubros
          </a>
          <a href="#preguntas" className="transition-colors duration-200 hover:text-label">
            Preguntas
          </a>
        </nav>
        <BotonAccion href={destino} chico />
      </header>

      {/* ============ Inicio: qué es y para quién ============ */}
      <section className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 pb-16 pt-14 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:pb-28 lg:pt-24">
        <div>
          <h1 className="titulo-portada max-w-[19ch]">Busca compras municipales y arma tu cotización.</h1>
          <p className="mt-6 max-w-[30ch] text-title-3 lg:text-title-2">
            Para pymes de la Región de Coquimbo que quieren venderle a su municipalidad.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <BotonAccion href={destino} />
            <a
              href="#como-funciona"
              className="group flex min-h-11 items-center gap-0.5 text-body text-tint underline-offset-4 hover:underline"
            >
              Cómo funciona
              <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.4} aria-hidden />
            </a>
          </div>
          <p className="mt-8 text-subhead text-label-2">Datos oficiales de Mercado Público · Las 15 municipalidades de la región</p>
        </div>

        <div>
          <DemoAnimada />
          <div className="mt-5 flex lg:justify-end">
            <DatoEjemplo />
          </div>
        </div>
      </section>

      {/* ============ Cómo funciona ============ */}
      <section id="como-funciona" className="scroll-mt-8 bg-card py-16 lg:py-28">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="titulo-seccion max-w-[18ch]">Tu próxima venta ya está publicada.</h2>

          <ol className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-3">
            <Paso titulo="Busca" texto="Cada día revisamos las compras de las 15 municipalidades y te mostramos las de tu rubro.">
              <div className="flex items-center gap-3.5 rounded-2xl bg-card px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#ff9500] text-white">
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
            <Paso titulo="Compara" texto="Vemos si tienes lo que piden y si tu precio conviene frente a lo que suele pagar la municipalidad.">
              <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <p className="text-footnote text-label-2">Tienes</p>
                <p className="text-title-2 font-semibold num">4 de 5 productos</p>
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
            <Paso titulo="Cotiza" texto="La cotización sale armada con tus precios. La revisas y la descargas en PDF.">
              <div className="rounded-2xl bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                <div className="flex items-baseline justify-between">
                  <p className="text-body text-label-2">Total con IVA</p>
                  <p className="text-title-2 font-semibold num">$1.899.835</p>
                </div>
                <p className="mt-3 flex items-center gap-2 border-t border-separator pt-3 text-subhead font-medium text-label-2">
                  <FileText className="size-4 text-tint" aria-hidden />
                  Cotización lista en PDF
                </p>
              </div>
            </Paso>
          </ol>
          <DatoEjemplo className="mt-6" />
        </div>
      </section>

      {/* ============ Para tu negocio ============ */}
      <section id="rubros" className="mx-auto max-w-[1200px] scroll-mt-8 px-6 py-16 lg:py-28">
        <h2 className="titulo-seccion">Para tu negocio</h2>
        <p className="mt-3 max-w-[44ch] text-title-3 text-label-2">Buscamos los productos de lo que vendes. Hoy funciona para estos tres rubros.</p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {LISTA_RUBROS.map((r) => (
            <li key={r.id} className="overflow-hidden rounded-card bg-card shadow-[var(--card-shadow)]">
              <div className="relative h-44 overflow-hidden">
                <Foto src={FOTO_RUBRO[r.id].src} alt={FOTO_RUBRO[r.id].alt} className="absolute inset-0 size-full" />
              </div>
              <div className="p-5">
                <p className="text-headline font-semibold">{r.nombre}</p>
                <p className="mt-1 text-subhead text-label-2">{r.descripcion}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ Preguntas frecuentes ============ */}
      <section id="preguntas" className="scroll-mt-8 bg-card py-16 lg:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 md:grid-cols-[1fr_1.4fr]">
          <h2 className="titulo-seccion max-w-[10ch]">Preguntas frecuentes</h2>
          <div className="group-list bg-grouped">
            {PREGUNTAS.map(([p, r]) => (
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
      <section className="mx-auto flex max-w-[1200px] flex-col items-center px-6 py-20 text-center lg:py-28">
        <h2 className="titulo-seccion max-w-[16ch]">Mira cómo se ve con las compras de hoy.</h2>
        <p className="mt-4 text-title-3 text-label-2">No necesitas crear una cuenta.</p>
        <div className="mt-8">
          <BotonAccion href={destino} />
        </div>
      </section>

      <footer className="border-t border-separator">
        <p className="mx-auto max-w-[1200px] px-6 py-8 text-footnote text-label-2">Licita Simple · Prototipo universitario · Organización Digital</p>
      </footer>
    </div>
  );
}

/** Botón principal (píldora azul, estilo apple.com): cambia de tono al pasar el mouse, no crece. */
function BotonAccion({ href, chico = false }: { href: string; chico?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "shrink-0 items-center rounded-full bg-tint font-medium text-white transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--tint)_86%,black)] active:bg-[color-mix(in_srgb,var(--tint)_78%,black)]",
        chico ? "hidden min-h-11 px-4 text-subhead sm:flex" : "flex min-h-12 px-6 text-headline",
      )}
    >
      {ACCION}
    </Link>
  );
}

function Paso({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <li className="min-w-0 rounded-card bg-grouped p-6">
      <div className="mb-7 flex min-h-[136px] items-center">
        <div className="w-full">{children}</div>
      </div>
      <p className="text-title-3 font-semibold">{titulo}</p>
      <p className="mt-1 text-body text-label-2">{texto}</p>
    </li>
  );
}
