import { ChevronDown } from "lucide-react";
import Link from "next/link";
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

const PASOS = [
  ["Nos cuentas qué vendes", "Eliges tu rubro y las comunas donde puedes despachar."],
  [
    "Te avisamos cuando hay una compra para ti",
    "Revisamos Mercado Público cuatro veces al día. Si una municipalidad pide productos que tienes, te llega un mensaje por Telegram.",
  ],
  [
    "Decides con números a la vista",
    "Ves cuánto podrías vender, qué productos tienes y si tu precio compite con lo que suele pagar la municipalidad.",
  ],
  ["Descargas la cotización", "Sale armada con tus precios. La revisas, ajustas lo que quieras y la bajas en PDF."],
] as const;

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
          <a href="#como-funciona" className="hidden text-label-2 transition-colors hover:text-label md:inline">
            Cómo funciona
          </a>
          <a href="#preguntas" className="hidden text-label-2 transition-colors hover:text-label md:inline">
            Preguntas
          </a>
          <Link
            href={destino}
            className="flex min-h-10 items-center rounded-lg border border-[#D9DEE4] px-3.5 font-medium text-label transition-colors hover:bg-card"
          >
            Entrar
          </Link>
        </nav>
        </div>
      </header>

      {/* Inicio: una idea, un botón */}
      <section className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:pb-32 lg:pt-20">
        <div>
          <h1 className="titulo-portada max-w-[18ch]">Encuentra compras de municipalidades y arma tu cotización en minutos.</h1>
          <p className="mt-6 max-w-[40ch] text-title-3 text-label-2">
            Para pymes de la Región de Coquimbo. Te avisamos por Telegram cuando publican algo de tu rubro y la cotización sale con tus precios.
          </p>
          <Link
            href={destino}
            className="mt-9 inline-flex min-h-12 items-center rounded-lg bg-tint px-6 text-headline font-medium text-white transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--tint)_86%,black)]"
          >
            Ver las compras de hoy
          </Link>
          <p className="mt-7 text-subhead text-label-3">Datos de Mercado Público, actualizados cada 6 horas</p>
        </div>
        <VistaProducto />
      </section>

      {/* Cómo funciona: lista simple, sin tarjetas */}
      <section id="como-funciona" className="scroll-mt-8 bg-card py-20 lg:py-32">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <h2 className="titulo-seccion max-w-[14ch]">De la compra publicada a tu cotización.</h2>
            <p className="mt-5 max-w-[36ch] text-body text-label-2">
              Pensado para el dueño de una pyme que no tiene tiempo de revisar Mercado Público todos los días.
            </p>
          </div>
          <ol className="divide-y divide-separator border-y border-separator">
            {PASOS.map(([titulo, texto]) => (
              <li key={titulo} className="py-6">
                <p className="text-headline font-semibold">{titulo}</p>
                <p className="mt-1.5 max-w-[52ch] text-body text-label-2">{texto}</p>
              </li>
            ))}
          </ol>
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
