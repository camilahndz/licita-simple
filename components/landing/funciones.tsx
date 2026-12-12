"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import capCotizacion from "@/public/portada/app-cotizacion.png";
import capDocumentos from "@/public/portada/app-documentos.png";
import { CruceAnimado } from "./cruce-animado";

type Funcion = { id: string; tab: string; titulo: string; texto: string; puntos: string[]; captura?: StaticImageData; alt?: string };

const FUNCIONES: Funcion[] = [
  {
    id: "avisos",
    tab: "Avisos",
    titulo: "Te enteras el mismo día que publican.",
    texto: "Revisamos Mercado Público cuatro veces al día y te mandamos por Telegram las compras de tu rubro.",
    puntos: ["Las 15 municipalidades de la región", "Solo lo que vendes", "Recordatorio antes del cierre"],
  },
  {
    id: "compara",
    tab: "Compara",
    titulo: "Sabes en segundos si te conviene.",
    texto: "Cruzamos cada producto que piden con tu lista de precios y te decimos cuánto podrías vender.",
    puntos: ["Qué tienes y qué te falta", "Tu precio frente al del Estado", "Días que quedan para ofertar"],
  },
  {
    id: "cotiza",
    tab: "Cotiza",
    titulo: "La cotización sale armada.",
    texto: "Con tus precios, el IVA calculado y las condiciones de despacho. La revisas y la descargas en PDF.",
    puntos: ["Cambia precios o quita productos", "Total con IVA al instante", "PDF listo para subir"],
    captura: capCotizacion,
    alt: "Pantalla de cotización con productos, condiciones y total",
  },
  {
    id: "documentos",
    tab: "Documentos",
    titulo: "No quedas fuera por un papel vencido.",
    texto: "Te mostramos qué certificados están al día, cuáles vencen pronto y dónde se renuevan.",
    puntos: ["F30, deuda fiscal y vigencia", "Aviso antes de que venzan", "Enlace al trámite"],
    captura: capDocumentos,
    alt: "Pantalla Mis documentos con el estado de cada certificado",
  },
];

/** Funciones en pestañas: la píldora se desliza con un resorte (layoutId) y el contenido cambia con un fundido. */
export function Funciones() {
  const [activa, setActiva] = useState(FUNCIONES[0].id);
  const f = FUNCIONES.find((x) => x.id === activa)!;

  return (
    <MotionConfig reducedMotion="user">
      <div role="tablist" aria-label="Funciones" className="mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-separator bg-white p-1">
        {FUNCIONES.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={x.id === activa}
            aria-controls="panel-funcion"
            onClick={() => setActiva(x.id)}
            className="relative min-h-10 shrink-0 rounded-full px-3 text-footnote font-medium sm:px-5 sm:text-subhead transition-colors duration-200 sm:px-5"
            style={{ color: x.id === activa ? "#fff" : "var(--label-2)" }}
          >
            {x.id === activa && (
              <motion.span
                layoutId="pildora-funcion"
                className="absolute inset-0 rounded-full bg-label"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{x.tab}</span>
          </button>
        ))}
      </div>

      <div id="panel-funcion" role="tabpanel" className="mt-12 lg:mt-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16"
          >
            <div>
              <h3 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.02em]">{f.titulo}</h3>
              <p className="mt-3 text-body text-label-2">{f.texto}</p>
              <ul className="mt-6 space-y-2.5 text-body">
                {f.puntos.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-tint" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            {f.captura ? (
              <figure className="overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-[0_24px_48px_-28px_rgb(11_27_43/0.3)]">
                <Image src={f.captura} alt={f.alt!} sizes="(min-width: 1024px) 680px, 100vw" className="block h-auto w-full" />
              </figure>
            ) : f.id === "avisos" ? (
              <AvisoTelegram />
            ) : (
              <CruceAnimado />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

/** Así llega un aviso: un chat de Telegram con el mensaje del bot (mismo contenido que manda la app). */
function AvisoTelegram() {
  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-xl border border-separator bg-[#E6EBEE] shadow-[0_24px_48px_-28px_rgb(11_27_43/0.3)]">
      <div className="flex items-center gap-3 border-b border-black/5 bg-white px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-label text-[12px] font-semibold text-white" aria-hidden>
          LS
        </span>
        <div>
          <p className="text-subhead font-semibold">Licita Simple</p>
          <p className="text-caption text-label-2">bot</p>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.25 }}
          className="max-w-[92%] rounded-2xl rounded-tl-md bg-white px-4 py-3 text-subhead leading-relaxed shadow-sm"
        >
          <p className="font-semibold">Nueva compra en La Serena: Muy buena</p>
          <p className="mt-1">Tienes 4 de 5 productos y tu precio está bajo el del Estado.</p>
          <p className="mt-2 text-label-2">Pintura y accesorios para escuelas (Municipalidad de La Serena)</p>
          <p className="text-label-2">Cierra en 3 días</p>
          <p className="mt-2 font-medium text-tint">Ver la compra</p>
          <p className="mt-1 text-right text-caption text-label-3">09:12</p>
        </motion.div>
      </div>
    </div>
  );
}
