import { FlaskConical } from "lucide-react";
import { NOMBRE_ETIQUETA } from "@/lib/analisis";
import { textoDias } from "@/lib/fechas";
import type { Etiqueta } from "@/lib/tipos";
import { cn } from "@/lib/utils";

/** Sello obligatorio para todo dato inventado. */
export function DatoEjemplo({ className, sobreFoto = false }: { className?: string; sobreFoto?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-caption font-medium",
        sobreFoto ? "glass-dark text-white" : "bg-gray-soft text-label-2",
        className,
      )}
    >
      <FlaskConical className="size-3" strokeWidth={2.2} aria-hidden />
      Dato de ejemplo
    </span>
  );
}

const ESTILO_ETIQUETA: Record<Etiqueta, string> = {
  muy_buena: "bg-ok-soft text-ok-ink",
  buena: "bg-tint-soft text-tint",
  con_calma: "bg-gray-soft text-label-2",
};

export function EtiquetaChip({ etiqueta, sobreFoto = false }: { etiqueta: Etiqueta; sobreFoto?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-subhead font-semibold",
        sobreFoto ? "glass-dark text-white" : ESTILO_ETIQUETA[etiqueta],
      )}
    >
      {sobreFoto && <span className={cn("mr-1.5 size-2 rounded-full", PUNTO_ETIQUETA[etiqueta])} aria-hidden />}
      {NOMBRE_ETIQUETA[etiqueta]}
    </span>
  );
}

const PUNTO_ETIQUETA: Record<Etiqueta, string> = {
  muy_buena: "bg-ok",
  buena: "bg-tint",
  con_calma: "bg-white/70",
};

/** Semáforo de días al cierre: verde 5+, ámbar 1–4, rojo solo si cierra hoy. */
export function colorDias(dias: number) {
  if (dias >= 5) return { punto: "bg-ok", texto: "text-ok-ink", suave: "bg-ok-soft" };
  if (dias >= 1) return { punto: "bg-warn", texto: "text-warn-ink", suave: "bg-warn-soft" };
  return { punto: "bg-bad", texto: "text-bad-ink", suave: "bg-bad-soft" };
}

export function Semaforo({ dias, sobreFoto = false, className }: { dias: number; sobreFoto?: boolean; className?: string }) {
  const c = colorDias(dias);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-subhead font-semibold num",
        sobreFoto ? "glass-dark text-white" : cn(c.suave, c.texto),
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", c.punto, dias <= 0 && "animate-pulse")} aria-hidden />
      {textoDias(dias)}
    </span>
  );
}

/** Barra segmentada: un segmento por producto pedido. */
export function BarraCobertura({ cubiertos, total, className }: { cubiertos: number; total: number; className?: string }) {
  const segmentos = Math.min(total, 12);
  const llenos = Math.round((cubiertos / Math.max(total, 1)) * segmentos);
  return (
    <div className={cn("flex gap-1", className)} role="img" aria-label={`Tienes ${cubiertos} de ${total} productos`}>
      {Array.from({ length: segmentos }, (_, i) => (
        <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < llenos ? "bg-ok" : "bg-fill-strong")} />
      ))}
    </div>
  );
}
