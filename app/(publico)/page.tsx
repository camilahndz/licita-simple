import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { EnlaceRueda } from "@/components/landing/enlace-rueda";
import { Funciones } from "@/components/landing/funciones";
import { VistaProducto } from "@/components/landing/vista-producto";
import { haySesion } from "@/lib/perfil";
import { Geist } from "next/font/google";

// Letra propia de la portada (estilo sobrio, elegido por Camila). La app sigue con su letra.
const geist = Geist({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "Licita Simple | Compras municipales para pymes de Coquimbo",
  description:
    "Te avisamos por Telegram cuando una municipalidad de la Región de Coquimbo publica una compra de lo que vendes, y te armamos la cotización con tus precios.",
};

const PREGUNTAS = [
  [
    "¿De dónde salen las compras?",
    "De Mercado Público, el sitio oficial donde el Estado publica lo que compra. Revisamos las compras abiertas de las 15 municipalidades de la Región de Coquimbo.",
  ],
  [
    "¿Necesito saber de licitaciones?",
    "No. Una licitación es cuando la municipalidad publica lo que necesita y las empresas mandan su precio. Te explicamos cada número y te decimos por dónde empezar.",
  ],
  ["¿Para qué rubros funciona?", "Hoy, ferreterías, librerías y artículos de oficina, y empresas de aseo e higiene."],
  [
    "¿Y la Compra Ágil?",
    "Son compras más chicas que la municipalidad cierra en un día hábil. Todavía no las mostramos.",
  ],
  [
    "¿Qué pasa con mis documentos?",
    "Te mostramos cuáles están al día y cuáles vencen pronto, como el certificado de deuda fiscal, para que no quedes fuera por un papel vencido.",
  ],
  ["¿Tiene costo?", "No. Hoy usar Licita Simple es gratis."],
] as const;

export default async function Inicio() {
  const destino = (await haySesion()) ? "/hoy" : "/entrar";

  return (
    <div className={`portada bg-grouped ${geist.className}`}>
      <header className="border-b border-separator">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-6 px-6 pb-3 pt-[calc(var(--safe-top)+12px)]">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-headline font-semibold tracking-[-0.01em]">
          <span className="grid size-[26px] place-items-center rounded-md bg-label text-[12px] font-semibold text-white" aria-hidden>
            LS
          </span>
          Licita Simple
        </Link>
        <nav aria-label="Secciones" className="flex items-center gap-7 text-subhead">
          <EnlaceRueda href="#funciones" className="hidden text-label-2 md:inline">
            Funciones
          </EnlaceRueda>
          <EnlaceRueda href="#preguntas" className="hidden text-label-2 md:inline">
            Preguntas
          </EnlaceRueda>
          <Link
            href={destino}
            className="flex min-h-10 items-center rounded-lg border border-[#D9DEE4] px-3.5 font-medium text-label transition-colors hover:bg-card"
          >
            Entrar
          </Link>
        </nav>
        </div>
      </header>

      {/* Inicio: centrado, la app real debajo */}
      <section className="mx-auto max-w-[1200px] px-6 pb-20 pt-14 text-center lg:pb-28 lg:pt-24">
        <h1 className="titulo-portada mx-auto max-w-[22ch]">Encuentra compras de municipalidades y arma tu cotización en minutos.</h1>
        <p className="mx-auto mt-6 max-w-[52ch] text-title-3 text-label-2">
          Para pymes de la Región de Coquimbo. Te avisamos por Telegram cuando publican algo de tu rubro y la cotización sale con tus precios.
        </p>
        <Link
          href={destino}
          className="mt-9 inline-flex min-h-12 items-center rounded-lg bg-tint px-6 text-headline font-medium text-white transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--tint)_86%,black)]"
        >
          Ver las compras de hoy
        </Link>
        <p className="mt-5 text-subhead text-label-3">Datos de Mercado Público, actualizados cada 6 horas</p>
        <div className="mx-auto mt-14 max-w-[1040px] text-left lg:mt-20">
          <VistaProducto />
        </div>
      </section>

      {/* Funciones en pestañas */}
      <section id="funciones" className="scroll-mt-8 bg-card py-20 lg:py-32">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="titulo-seccion mx-auto max-w-[24ch] text-center">Todo lo que necesitas para venderle a tu municipalidad.</h2>
          <div className="mt-10">
            <Funciones />
          </div>
        </div>
      </section>

      {/* Preguntas */}
      <section id="preguntas" className="scroll-mt-8 py-20 lg:py-32">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <h2 className="titulo-seccion">Preguntas frecuentes</h2>
          <div className="divide-y divide-separator border-y border-separator">
            {PREGUNTAS.map(([p, r]) => (
              <details key={p} className="group/p">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-headline font-semibold [&::-webkit-details-marker]:hidden">
                  {p}
                  <ChevronDown className="size-5 shrink-0 text-label-3 transition-transform duration-200 group-open/p:rotate-180" aria-hidden />
                </summary>
                <p className="max-w-[56ch] pb-6 text-body text-label-2">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-separator">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-10 text-footnote text-label-2 sm:flex-row sm:justify-between">
          <p>© 2026 Licita Simple. Región de Coquimbo, Chile.</p>
          <p>Datos públicos de Mercado Público, de la Dirección ChileCompra.</p>
        </div>
      </footer>
    </div>
  );
}
