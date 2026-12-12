"use client";

import { motion } from "motion/react";

const DIGITOS = "0123456789";

/** Número con dígitos que ruedan como un odómetro (cada columna con su resorte, las de la izquierda esperan un poco). */
export function Odometro({ valor, className }: { valor: number; className?: string }) {
  const texto = "$" + Math.round(valor).toLocaleString("es-CL");
  const chars = texto.split("");
  return (
    <span className={className} aria-label={texto} role="text">
      <span aria-hidden className="inline-flex overflow-hidden leading-none">
        {chars.map((c, i) => {
          const desdeDerecha = chars.length - 1 - i;
          if (!DIGITOS.includes(c)) return <span key={`s${desdeDerecha}`}>{c}</span>;
          return (
            <span key={`d${desdeDerecha}`} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                animate={{ y: `${-Number(c)}em` }}
                transition={{ type: "spring", stiffness: 280, damping: 26, delay: desdeDerecha * 0.05 }}
              >
                {DIGITOS.split("").map((d) => (
                  <span key={d} className="block h-[1em] text-center">
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
