"use client";

// Movimiento con Motion (motion.dev), no con keyframes hechos a mano.
// MotionConfig reducedMotion="user" respeta "reducir movimiento" del sistema.
import { MotionConfig, motion } from "motion/react";

const SUAVE = [0.16, 1, 0.3, 1] as const;

/** Fundido corto al cambiar de pantalla. Solo opacidad: un transform rompería lo "fixed" de adentro. */
export function FundidoPantalla({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}

/** Barra horizontal que crece hasta su ancho la primera vez que se ve. */
export function BarraCrece({ ancho, className }: { ancho: number; className?: string }) {
  return (
    <motion.span
      className={className}
      style={{ display: "block", height: "100%", originX: 0, width: `${Math.max(ancho * 100, 4)}%` }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: SUAVE, delay: 0.15 }}
    />
  );
}
