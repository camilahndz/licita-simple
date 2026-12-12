"use client";

import { motion } from "motion/react";
import { useState } from "react";

/** Enlace cuyas letras ruedan hacia arriba al pasar el mouse o con el teclado (una tras otra). */
export function EnlaceRueda({ href, children, className }: { href: string; children: string; className?: string }) {
  const [activo, setActivo] = useState(false);
  return (
    <a
      href={href}
      className={className}
      onMouseEnter={() => setActivo(true)}
      onMouseLeave={() => setActivo(false)}
      onFocus={() => setActivo(true)}
      onBlur={() => setActivo(false)}
      aria-label={children}
    >
      <span aria-hidden className="inline-flex">
        {children.split("").map((c, i) => (
          <span key={i} className="relative inline-block h-[1.25em] overflow-hidden leading-[1.25em]">
            <motion.span
              className="flex flex-col"
              animate={{ y: activo ? "-50%" : "0%" }}
              transition={{ type: "spring", stiffness: 380, damping: 28, delay: i * 0.02 }}
            >
              <span>{c === " " ? " " : c}</span>
              <span className="text-label">{c === " " ? " " : c}</span>
            </motion.span>
          </span>
        ))}
      </span>
    </a>
  );
}
