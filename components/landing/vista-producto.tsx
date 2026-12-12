"use client";

import { MotionConfig, motion } from "motion/react";
import Image from "next/image";
import captura from "@/public/portada/app-hoy.png";

/** La app real ("Lo de hoy") en una ventana de navegador. Entra una vez con Motion, sin bucle. */
export function VistaProducto() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.figure
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-[0_30px_60px_-30px_rgb(11_27_43/0.35)]"
      >
        <div className="flex h-7 items-center gap-1.5 border-b border-[#E3E7EC] bg-[#F5F7F9] pl-3" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#D5DAE0]" />
          <span className="size-2.5 rounded-full bg-[#D5DAE0]" />
          <span className="size-2.5 rounded-full bg-[#D5DAE0]" />
        </div>
        <Image
          src={captura}
          alt="Pantalla Lo de hoy de Licita Simple: la mejor compra del día, cuánto podrías vender y tus documentos"
          priority
          sizes="(min-width: 1024px) 1040px, 100vw"
          className="block h-auto w-full"
        />
      </motion.figure>
    </MotionConfig>
  );
}
