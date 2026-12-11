"use client";

import { MotionConfig, motion } from "motion/react";

const SUAVE = [0.16, 1, 0.3, 1] as const;

/**
 * Lo que vive el dueño de una ferretería: le llega el aviso por Telegram y,
 * al abrirlo, ve la compra con lo que podría vender. Una sola entrada animada (Motion), sin bucle.
 */
export function VistaProducto() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative mx-auto flex w-full max-w-[440px] flex-col lg:mr-0" aria-label="Así se ve una compra en Licita Simple" role="img">
        {/* Compra abierta en la app */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: SUAVE }}
          className="rounded-[24px] bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_60px_-28px_rgb(0_0_0/0.28)] sm:p-7"
        >
          <p className="text-footnote font-medium text-ok-ink">Cierra el viernes</p>
          <p className="mt-1 text-title-3 font-semibold leading-snug">
            La Municipalidad de La Serena necesita 120 galones de pintura y accesorios
          </p>

          <div className="mt-6 grid grid-cols-2 gap-6 border-t border-separator pt-5">
            <div>
              <p className="text-footnote text-label-2">Podrías vender</p>
              <p className="mt-0.5 text-title-2 font-semibold tracking-[-0.02em] num sm:text-title-1">$2.095.500</p>
              <p className="text-footnote text-label-2">sin IVA</p>
            </div>
            <div>
              <p className="text-footnote text-label-2">Tienes</p>
              <p className="mt-0.5 text-title-2 font-semibold tracking-[-0.02em] num sm:text-title-1">4 de 5</p>
              <p className="text-footnote text-label-2">productos</p>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 text-subhead">
            {[
              ["Pintura látex, 80 galones", "Lo tienes"],
              ["Esmalte sintético, 40 galones", "Lo tienes"],
              ["Rodillos y brochas", "Lo tienes"],
              ["Carretilla", "No lo tienes"],
            ].map(([p, e]) => (
              <li key={p} className="flex items-baseline justify-between gap-4">
                <span className={e === "No lo tienes" ? "text-label-2" : undefined}>{p}</span>
                <span className={e === "No lo tienes" ? "shrink-0 text-label-2" : "shrink-0 font-medium text-ok-ink"}>{e}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Aviso de Telegram que llega encima */}
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: SUAVE, delay: 0.6 }}
          className="relative z-10 order-first -mb-3 ml-auto mr-4 w-[86%] rounded-2xl bg-card/95 px-4 py-3 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)] ring-1 ring-black/5 backdrop-blur sm:absolute sm:-right-6 sm:-top-10 sm:mr-0 sm:w-[300px]"
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-footnote font-semibold">Telegram</p>
            <p className="text-caption text-label-2">ahora</p>
          </div>
          <p className="mt-0.5 text-footnote leading-snug text-label-2">
            Nueva compra en La Serena: pintura y accesorios. Tienes 4 de 5 productos.
          </p>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
