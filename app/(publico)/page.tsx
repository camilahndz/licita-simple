import { BellRing, ChevronDown, FileCheck2, FileText, MapPin, Scale, Search, ShieldCheck, Timer } from "lucide-react";
import { Geist } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import {
  AlVer,
  BarraDocumentos,
  BarrasPrecio,
  Cinta,
  ConMovimiento,
  Entrada,
  PasosCotizacion,
  PilaAvisos,
} from "@/components/landing/animados";
import { CruceAnimado } from "@/components/landing/cruce-animado";
import { EnlaceRueda } from "@/components/landing/enlace-rueda";
import { haySesion, perfilGuardado } from "@/lib/perfil";
import capCotizacion from "@/public/portada/app-cotizacion.png";
import capDocumentos from "@/public/portada/app-documentos.png";
import capHoy from "@/public/portada/app-hoy.png";
import fotoMunicipio from "@/public/portada/municipio.jpg";

// Letra propia de la portada. La app sigue con su letra.
const geist = Geist({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "Licita Simple | Compras municipales para pymes de Coquimbo",
  description:
    "Te avisamos por Telegram cuando una municipalidad de la Región de Coquimbo publica una compra de lo que vendes, y te armamos la cotización con tus precios.",
};

const COMUNAS = [
  "La Serena", "Coquimbo", "Ovalle", "Illapel", "Vicuña", "Andacollo", "La Higuera", "Paihuano",
  "Monte Patria", "Combarbalá", "Punitaqui", "Río Hurtado", "Salamanca", "Los Vilos", "Canela",
];

const SECCIONES = [
  { id: "avisos", nombre: "Avisos", Icono: BellRing },
  { id: "compara", nombre: "Compara", Icono: Scale },
  { id: "cotiza", nombre: "Cotiza", Icono: FileText },
  { id: "documentos", nombre: "Documentos", Icono: FileCheck2 },
];

const EXTRAS = [
  { Icono: MapPin, t: "Toda la región", d: "Las 15 municipalidades de Coquimbo en un solo lugar." },
  { Icono: Search, t: "Solo tu rubro", d: "Ferretería, librería y oficina, o aseo e higiene." },
  { Icono: Timer, t: "Cuatro revisiones al día", d: "Buscamos compras nuevas cada 6 horas." },
  { Icono: BellRing, t: "Recordatorio de cierre", d: "Te avisamos antes de que cierre una compra que te conviene." },
  { Icono: Scale, t: "Precio de referencia", d: "Comparamos tu precio con lo que suele pagar el Estado." },
  { Icono: ShieldCheck, t: "Datos oficiales", d: "Todo sale de Mercado Público, de la Dirección ChileCompra." },
];

const PREGUNTAS = [
  ["¿De dónde salen las compras?", "De Mercado Público, el sitio oficial donde el Estado publica lo que compra. Revisamos las compras abiertas de las 15 municipalidades de la Región de Coquimbo."],
  ["¿Necesito saber de licitaciones?", "No. Una licitación es cuando la municipalidad publica lo que necesita y las empresas mandan su precio. Te explicamos cada número y te decimos por dónde empezar."],
  ["¿Para qué rubros funciona?", "Hoy, ferreterías, librerías y artículos de oficina, y empresas de aseo e higiene."],
  ["¿Y la Compra Ágil?", "Son compras más chicas que la municipalidad cierra en un día hábil. Todavía no las mostramos."],
  ["¿Qué pasa con mis documentos?", "Te mostramos cuáles están al día y cuáles vencen pronto, como el certificado de deuda fiscal, para que no quedes fuera por un papel vencido."],
  ["¿Tiene costo?", "No. Hoy usar Licita Simple es gratis."],
] as const;

export default async function Inicio() {
  // Con sesión: se ve con qué negocio entraste y los botones llevan a tu panel.
  // Sin sesión: "Iniciar sesión" arriba y "Crear cuenta gratis" como acción principal.
  const conSesion = await haySesion();
  const perfil = conSesion ? await perfilGuardado() : null;
  const destino = conSesion ? (perfil ? "/hoy" : "/empezar") : "/entrar";
  const accion = conSesion ? "Ver las compras de hoy" : "Crear cuenta gratis";
  const iniciales = (perfil?.negocio ?? "")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(-2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <ConMovimiento>
      <div className={`portada overflow-x-clip bg-grouped ${geist.className}`}>
        {/* ============ Inicio: foto de un edificio municipal de fondo ============ */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[760px] lg:h-[860px]" aria-hidden>
            <Image src={fotoMunicipio} alt="" fill priority sizes="100vw" className="object-cover object-[50%_30%]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_22_50/0.72)_0%,rgb(5_22_50/0.55)_40%,rgb(5_22_50/0.15)_62%,rgb(255_255_255/0)_75%,#fff_100%)]" />
          </div>

          {/* Barra flotante tipo píldora */}
          <header className="relative z-10 flex justify-center px-4 pt-[calc(var(--safe-top)+16px)]">
            <nav
              aria-label="Principal"
              className="flex w-full max-w-[640px] items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B1B2B]/80 py-1.5 pl-4 pr-1.5 text-white shadow-lg backdrop-blur-md"
            >
              <Link href="/" className="flex items-center gap-2 text-subhead font-semibold">
                <span className="grid size-6 place-items-center rounded-md bg-white text-[11px] font-bold text-[#0B1B2B]" aria-hidden>
                  LS
                </span>
                Licita Simple
              </Link>
              <div className="flex items-center gap-1 text-subhead">
                <EnlaceRueda href="#funciones" className="hidden px-3 text-white/75 md:inline">
                  Funciones
                </EnlaceRueda>
                <EnlaceRueda href="#preguntas" className="hidden px-3 text-white/75 md:inline">
                  Preguntas
                </EnlaceRueda>
                {conSesion ? (
                  <Link
                    href={destino}
                    className="flex items-center gap-2 rounded-xl bg-white py-1.5 pl-1.5 pr-3.5 font-medium text-[#0B1B2B] transition-colors hover:bg-white/90"
                    title={perfil ? `Entraste como ${perfil.negocio}` : "Entraste"}
                  >
                    <span className="grid size-7 place-items-center rounded-lg bg-[#0B1B2B] text-[11px] font-bold text-white" aria-hidden>
                      {iniciales || "TÚ"}
                    </span>
                    <span className="hidden max-w-[16ch] truncate sm:inline">{perfil?.negocio ?? "Mi cuenta"}</span>
                    <span className="sm:hidden">Mi panel</span>
                  </Link>
                ) : (
                  <Link href="/entrar" className="rounded-xl px-3.5 py-2 font-medium text-white transition-colors hover:bg-white/10">
                    Iniciar sesión
                  </Link>
                )}
              </div>
            </nav>
          </header>

          <div className="relative mx-auto max-w-[1200px] px-6 pt-16 text-center text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.45)] lg:pt-24">
            <Entrada>
              <h1 className="titulo-portada mx-auto max-w-[20ch] [text-shadow:0_2px_24px_rgb(0_0_0/0.25)]">
                Encuentra compras de municipalidades y arma tu cotización en minutos.
              </h1>
            </Entrada>
            <Entrada retraso={0.12}>
              <p className="mx-auto mt-5 max-w-[50ch] text-title-3 text-white/90">
                Para pymes de la Región de Coquimbo. Te avisamos por Telegram cuando publican algo de tu rubro y la cotización sale con tus precios.
              </p>
            </Entrada>
            <Entrada retraso={0.24}>
              <Link
                href={destino}
                className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-tint px-6 text-headline font-medium text-white shadow-[0_8px_24px_-8px_rgb(11_92_214/0.7)] transition-colors hover:bg-[color-mix(in_srgb,var(--tint)_86%,black)]"
              >
                {accion}
              </Link>
              <p className="mt-4 text-subhead font-medium text-white">
                {conSesion && perfil ? `Entraste como ${perfil.negocio}.` : "Gratis. Datos oficiales de Mercado Público."}
              </p>
            </Entrada>

            <Entrada retraso={0.4} className="mx-auto mt-14 max-w-[1040px] text-left lg:mt-16">
              <Ventana src={capHoy} alt="Pantalla Lo de hoy: la mejor compra del día, cuánto podrías vender y el estado de tus documentos" prioridad />
            </Entrada>
          </div>
        </section>

        {/* ============ Cinta de comunas ============ */}
        <section className="py-14 lg:py-20">
          <p className="mb-6 text-center text-subhead text-label-2">Revisamos las compras de las 15 municipalidades de la región</p>
          <Cinta items={COMUNAS} />
        </section>

        {/* ============ Banda oscura con atajos ============ */}
        <section id="funciones" className="scroll-mt-4 bg-[#111418] py-16 text-white lg:py-20">
          <div className="mx-auto max-w-[1200px] px-6 text-center">
            <AlVer>
              <h2 className="mx-auto max-w-[30ch] text-title-1 font-semibold tracking-[-0.02em]">
                Licita Simple no solo te avisa. Te acompaña hasta enviar la oferta.
              </h2>
            </AlVer>
            <ul className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-6">
              {SECCIONES.map(({ id, nombre, Icono }, i) => (
                <li key={id}>
                  <AlVer retraso={0.08 * i}>
                    <a href={`#${id}`} className="group flex flex-col items-center gap-2 text-subhead text-white/70 transition-colors hover:text-white">
                      <Icono className="size-6 transition-transform duration-200 group-hover:-translate-y-0.5" strokeWidth={1.8} aria-hidden />
                      {nombre}
                    </a>
                  </AlVer>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ============ Avisos ============ */}
        <Seccion id="avisos" etiqueta="Avisos" titulo="Te enteras el mismo día que publican.">
          <Fila
            sello="Telegram"
            colorSello="bg-[#E3F2FB] text-[#127FB4]"
            titulo="Un mensaje cuando aparece algo para ti"
            puntos={["Solo compras de tu rubro y tus comunas", "Si llegan muchas juntas, te mandamos un resumen", "Recordatorio antes del cierre"]}
            brillo="from-[#CDE8F7]"
          >
            <PilaAvisos />
          </Fila>
        </Seccion>

        {/* ============ Compara ============ */}
        <Seccion id="compara" etiqueta="Compara" titulo="Sabes en segundos si te conviene." fondo="bg-card">
          <Fila
            invertida
            sello="Tu lista de precios"
            colorSello="bg-[#E4F4EA] text-[#1F7A36]"
            titulo="Cruzamos cada producto con lo que vendes"
            puntos={["Qué tienes y qué te falta", "Cuánto podrías vender", "Tu precio frente al del Estado"]}
            brillo="from-[#D3EEDC]"
          >
            <div className="w-full max-w-[520px]">
              <CruceAnimado />
            </div>
          </Fila>
        </Seccion>

        {/* ============ Cotiza ============ */}
        <Seccion id="cotiza" etiqueta="Cotiza" titulo="La cotización sale armada. Tú solo la revisas.">
          <AlVer>
            <Ventana src={capCotizacion} alt="Pantalla de cotización con productos, condiciones y el total con IVA" />
          </AlVer>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Tarjeta titulo="Precios que compiten" texto="Ves al tiro si tu total está por debajo de lo que suele pagar la municipalidad.">
              <BarrasPrecio />
            </Tarjeta>
            <Tarjeta titulo="PDF listo para subir" texto="Ajustas precios o quitas productos, y descargas la cotización con el IVA calculado.">
              <PasosCotizacion />
            </Tarjeta>
          </div>
        </Seccion>

        {/* ============ Documentos ============ */}
        <Seccion id="documentos" etiqueta="Documentos" titulo="No quedas fuera por un papel vencido." fondo="bg-card">
          <Fila
            sello="Certificados"
            colorSello="bg-[#FDECEC] text-[#B42318]"
            titulo="Sabes qué renovar antes de ofertar"
            puntos={["F30, deuda fiscal, vigencia y declaración jurada", "Aviso antes de que venzan", "Dónde se renueva cada uno"]}
            brillo="from-[#F9DADA]"
          >
            <div className="relative w-full max-w-[560px]">
              <Ventana src={capDocumentos} alt="Pantalla Mis documentos con el estado de cada certificado" />
              <div className="absolute -bottom-8 -left-4 hidden sm:block lg:-left-10">
                <BarraDocumentos />
              </div>
            </div>
          </Fila>
        </Seccion>

        {/* ============ Más funciones ============ */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-[1000px] px-6">
          <div className="grid gap-px overflow-hidden rounded-3xl border border-separator bg-separator sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ Icono, t, d }, i) => (
              <AlVer key={t} retraso={0.05 * (i % 3)} className="bg-white p-7">
                <Icono className="size-5 text-label-3" strokeWidth={1.8} aria-hidden />
                <p className="mt-4 text-headline font-semibold">{t}</p>
                <p className="mt-1.5 text-subhead text-label-2">{d}</p>
              </AlVer>
            ))}
          </div>
          </div>
        </section>

        {/* ============ Preguntas ============ */}
        <section id="preguntas" className="scroll-mt-8 pb-24 lg:pb-32">
          <div className="mx-auto grid max-w-[1000px] gap-8 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
            <div>
              <h2 className="text-title-2 font-semibold tracking-[-0.01em]">Preguntas frecuentes</h2>
              <p className="mt-2 text-subhead text-label-2">Lo que más nos preguntan las pymes.</p>
            </div>
            <div className="space-y-2.5">
              {PREGUNTAS.map(([p, r]) => (
                <details key={p} className="group/p rounded-2xl bg-card px-5">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-headline font-semibold [&::-webkit-details-marker]:hidden">
                    {p}
                    <ChevronDown className="size-5 shrink-0 text-label-3 transition-transform duration-200 group-open/p:rotate-180" aria-hidden />
                  </summary>
                  <p className="max-w-[56ch] pb-5 text-body text-label-2">{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ============ Cierre oscuro + pie ============ */}
        <footer className="bg-[#07090C] text-white">
          <div className="mx-auto max-w-[1200px] px-6 pt-20 text-center lg:pt-28">
            <AlVer>
              <h2 className="titulo-seccion mx-auto max-w-[18ch]">{conSesion ? "Mira las compras abiertas de hoy para tu rubro." : "Crea tu cuenta y mira las compras de tu rubro."}</h2>
              <Link
                href={destino}
                className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-white px-6 text-headline font-medium text-[#0B1B2B] transition-colors hover:bg-white/90"
              >
                {accion}
              </Link>
            </AlVer>
          </div>
          <div className="mx-auto mt-20 flex max-w-[1200px] flex-col gap-3 border-t border-white/10 px-6 py-10 text-footnote text-white/60 sm:flex-row sm:justify-between">
            <p>© 2026 Licita Simple. Región de Coquimbo, Chile.</p>
            <p>Datos públicos de Mercado Público, de la Dirección ChileCompra.</p>
          </div>
        </footer>
      </div>
    </ConMovimiento>
  );
}

/** Captura real de la app dentro de una ventana de navegador. */
function Ventana({ src, alt, prioridad = false }: { src: import("next/image").StaticImageData; alt: string; prioridad?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgb(11_27_43/0.55)]">
      <div className="flex h-8 items-center gap-1.5 border-b border-[#E3E7EC] bg-[#F5F7F9] pl-3.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#FF5F57]" />
        <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="size-2.5 rounded-full bg-[#28C840]" />
      </div>
      <Image src={src} alt={alt} priority={prioridad} sizes="(min-width: 1024px) 1040px, 100vw" className="block h-auto w-full" />
    </figure>
  );
}

function Seccion({ id, etiqueta, titulo, fondo = "", children }: { id: string; etiqueta: string; titulo: string; fondo?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-8 py-20 lg:py-28 ${fondo}`}>
      <div className="mx-auto max-w-[1100px] px-6">
        <AlVer className="text-center">
          <span className="inline-block rounded-full bg-[#EEF1F4] px-3 py-1 text-footnote font-medium text-label-2">{etiqueta}</span>
          <h2 className="titulo-seccion mx-auto mt-4 max-w-[20ch]">{titulo}</h2>
        </AlVer>
        <div className="mt-14 lg:mt-20">{children}</div>
      </div>
    </section>
  );
}

function Fila({
  sello,
  colorSello,
  titulo,
  puntos,
  brillo,
  invertida = false,
  children,
}: {
  sello: string;
  colorSello: string;
  titulo: string;
  puntos: string[];
  brillo: string;
  invertida?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <AlVer className={invertida ? "lg:order-2" : ""}>
        <span className={`inline-block rounded-full px-2.5 py-1 text-footnote font-medium ${colorSello}`}>{sello}</span>
        <h3 className="mt-4 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em]">{titulo}</h3>
        <ul className="mt-6 space-y-3 text-body">
          {puntos.map((p) => (
            <li key={p} className="flex gap-3">
              <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" aria-hidden>
                <circle cx="10" cy="10" r="10" className="fill-tint" />
                <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {p}
            </li>
          ))}
        </ul>
      </AlVer>
      <AlVer retraso={0.1} className={`relative flex justify-center ${invertida ? "lg:order-1" : ""}`}>
        <div className={`pointer-events-none absolute inset-0 -z-0 rounded-[40px] bg-radial ${brillo} to-transparent to-70% opacity-80 blur-2xl`} aria-hidden />
        <div className="relative flex w-full justify-center">{children}</div>
      </AlVer>
    </div>
  );
}

function Tarjeta({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <AlVer className="flex flex-col items-center rounded-3xl bg-card px-6 pb-8 pt-10 text-center">
      <div className="flex min-h-[170px] w-full items-center justify-center">{children}</div>
      <p className="mt-6 text-headline font-semibold">{titulo}</p>
      <p className="mx-auto mt-1.5 max-w-[40ch] text-subhead text-label-2">{texto}</p>
    </AlVer>
  );
}
