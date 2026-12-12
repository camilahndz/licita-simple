"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Odometro } from "./odometro";

// Ejemplo ilustrativo: una compra de pintura y lo que tiene la ferretería.
const PRODUCTOS = [
  { nombre: "Pintura látex", detalle: "120 galones", monto: 1_198_800, tiene: true },
  { nombre: "Esmalte sintético", detalle: "30 galones", monto: 479_700, tiene: true },
  { nombre: "Rodillos", detalle: "60 unidades", monto: 197_400, tiene: true },
  { nombre: "Brochas", detalle: "80 unidades", monto: 127_200, tiene: true },
  { nombre: "Carretilla", detalle: "4 unidades", monto: 0, tiene: false },
];

/** El cruce producto a producto: cada fila se marca y el monto sube como odómetro. */
export function CruceAnimado() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.5 });
  const quieto = useReducedMotion();
  const [hechos, setHechos] = useState(0);

  useEffect(() => {
    if (!visto || quieto || hechos >= PRODUCTOS.length) return;
    const t = setTimeout(() => setHechos((n) => n + 1), hechos === 0 ? 300 : 520);
    return () => clearTimeout(t);
  }, [visto, hechos, quieto]);

  // Con "reducir movimiento" se muestra todo marcado, sin la secuencia.
  const n = quieto ? PRODUCTOS.length : hechos;
  const total = PRODUCTOS.slice(0, n).reduce((s, p) => s + p.monto, 0);
  const tienes = PRODUCTOS.slice(0, n).filter((p) => p.tiene).length;

  return (
    <div ref={ref} className="rounded-xl border border-separator bg-white p-6 shadow-[0_24px_48px_-28px_rgb(11_27_43/0.3)] sm:p-8">
      <div className="flex items-end justify-between gap-6 border-b border-separator pb-5">
        <div>
          <p className="text-footnote text-label-2">Podrías vender</p>
          <Odometro valor={total} className="mt-1 block text-[2.25rem] font-semibold tracking-[-0.02em] num" />
        </div>
        <p className="whitespace-nowrap pb-1 text-subhead text-label-2 num">
          Tienes {tienes} de {PRODUCTOS.length}
        </p>
      </div>
      <ul className="mt-4 space-y-1">
        {PRODUCTOS.map((p, i) => {
          const hecho = i < n;
          return (
            <li key={p.nombre} className="flex items-center gap-3 py-2">
              <motion.span
                initial={false}
                className="grid size-6 shrink-0 place-items-center rounded-md border"
                animate={
                  hecho
                    ? { backgroundColor: p.tiene ? "#1F9D55" : "#E6E9EE", borderColor: p.tiene ? "#1F9D55" : "#E6E9EE", scale: [1, 0.85, 1] }
                    : { backgroundColor: "#FFFFFF", borderColor: "#D9DEE4", scale: 1 }
                }
                transition={{ duration: 0.35 }}
              >
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                  {p.tiene ? (
                    <motion.path
                      d="M3.5 8.5l3 3 6-7"
                      fill="none"
                      stroke="#fff"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: hecho ? 1 : 0 }}
                      transition={{ duration: 0.3, delay: 0.08 }}
                    />
                  ) : (
                    <motion.path
                      d="M4.5 4.5l7 7M11.5 4.5l-7 7"
                      fill="none"
                      stroke="#7A8796"
                      strokeWidth={2}
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: hecho ? 1 : 0 }}
                      transition={{ duration: 0.3, delay: 0.08 }}
                    />
                  )}
                </svg>
              </motion.span>
              <div className="min-w-0 flex-1">
                <p className={hecho && !p.tiene ? "text-body text-label-3" : "text-body"}>{p.nombre}</p>
                <p className="text-footnote text-label-2">{p.detalle}</p>
              </div>
              <motion.p
                initial={false}
                className="text-subhead font-medium num"
                animate={{ opacity: hecho ? 1 : 0 }}
                transition={{ duration: 0.25, delay: 0.15 }}
              >
                {p.tiene ? "$" + p.monto.toLocaleString("es-CL") : "No lo tienes"}
              </motion.p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
