"use client";

// Piezas animadas de la portada, todas con Motion (motion.dev).
// Patrones estudiados en shotbase.com (entrada del inicio, cinta de logos) y designbookmark.com/motion
// (pila de notificaciones, barra de pasos, barra segmentada). Código propio, sin copiar.
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export const SUAVE = [0.16, 1, 0.3, 1] as const;

export function ConMovimiento({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Entrada del inicio: cada hijo aparece subiendo, uno tras otro. */
export function Entrada({ children, retraso = 0, className }: { children: React.ReactNode; retraso?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: SUAVE, delay: retraso }}
    >
      {children}
    </motion.div>
  );
}

/** Aparece al entrar en pantalla (una vez). */
export function AlVer({ children, className, retraso = 0 }: { children: React.ReactNode; className?: string; retraso?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: SUAVE, delay: retraso }}
    >
      {children}
    </motion.div>
  );
}

/** Cinta que corre sola (como la de logos de shotbase), aquí con las 15 comunas. */
export function Cinta({ items }: { items: string[] }) {
  const quieto = useReducedMotion();
  const fila = (
    <div className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((c) => (
        <span key={c} className="whitespace-nowrap text-title-3 font-medium text-label-3">
          {c}
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <motion.div
        className="flex w-max"
        animate={quieto ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 40, ease: "linear", repeat: Infinity }}
      >
        {fila}
        <div aria-hidden>{fila}</div>
      </motion.div>
    </div>
  );
}

const AVISOS = [
  { titulo: "Nueva compra en La Serena: Muy buena", texto: "Pintura y accesorios. Tienes 4 de 5 productos.", hora: "09:12" },
  { titulo: "Nueva compra en Ovalle: Buena", texto: "200 sacos de cemento. Tu precio está bajo el del Estado.", hora: "11:40" },
  { titulo: "Recordatorio: cierra mañana", texto: "Palas y rastrillos para Coquimbo. Aún puedes ofertar.", hora: "15:05" },
];

/** Pila de avisos de Telegram que van llegando (idea de "notification stack"). */
export function PilaAvisos() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.5 });
  const quieto = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!visto || quieto || n >= AVISOS.length) return;
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 300 : 1100);
    return () => clearTimeout(t);
  }, [visto, n, quieto]);
  const mostrados = AVISOS.slice(0, quieto ? AVISOS.length : n).reverse();

  return (
    <div ref={ref} className="mx-auto flex min-h-[300px] w-full max-w-[400px] flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {mostrados.map((a, i) => (
          <motion.div
            key={a.titulo}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: i > 1 ? 0.55 : 1, y: 0, scale: i > 1 ? 0.97 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="flex gap-3 rounded-2xl border border-black/5 bg-white/90 p-3.5 shadow-[0_12px_32px_-16px_rgb(11_27_43/0.35)] backdrop-blur"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#229ED9] text-white" aria-hidden>
              <svg viewBox="0 0 24 24" className="size-5 fill-current">
                <path d="M21.5 4.3 18.4 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.6 13 2 11.6c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.3 1.1Z" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-subhead font-semibold">{a.titulo}</p>
                <p className="shrink-0 text-caption text-label-3">{a.hora}</p>
              </div>
              <p className="text-footnote text-label-2">{a.texto}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

const PASOS = ["Revisas", "Ajustas", "Descargas"];

/** Barra de pasos que avanza sola: la línea crece y cada paso se marca (idea de "step progress"). */
export function PasosCotizacion() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.6 });
  const quieto = useReducedMotion();
  const [paso, setPaso] = useState(0);
  useEffect(() => {
    if (!visto || quieto || paso >= PASOS.length) return;
    const t = setTimeout(() => setPaso((p) => p + 1), 700);
    return () => clearTimeout(t);
  }, [visto, paso, quieto]);
  const hechos = quieto ? PASOS.length : paso;

  return (
    <div ref={ref} className="w-full max-w-[320px]">
      <div className="relative flex justify-between">
        <span className="absolute inset-x-4 top-4 h-0.5 bg-[#E3E7EC]" aria-hidden>
          <motion.span
            className="absolute inset-y-0 left-0 bg-tint"
            animate={{ width: `${(Math.max(hechos - 1, 0) / (PASOS.length - 1)) * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </span>
        {PASOS.map((p, i) => {
          const ok = i < hechos;
          return (
            <div key={p} className="relative flex flex-col items-center gap-2">
              <motion.span
                initial={false}
                animate={{ backgroundColor: ok ? "#0B5CD6" : "#FFFFFF", borderColor: ok ? "#0B5CD6" : "#D9DEE4", scale: ok ? [1, 1.15, 1] : 1 }}
                transition={{ duration: 0.35 }}
                className="grid size-8 place-items-center rounded-full border-2 bg-white"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                  <motion.path
                    d="M3.5 8.5l3 3 6-7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{ pathLength: ok ? 1 : 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  />
                </svg>
              </motion.span>
              <span className="text-footnote font-medium text-label-2">{p}</span>
            </div>
          );
        })}
      </div>
      <motion.div
        initial={false}
        animate={{ opacity: hechos >= PASOS.length ? 1 : 0, y: hechos >= PASOS.length ? 0 : 6 }}
        className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-lg border border-[#E3E7EC] bg-white px-3 py-2 text-footnote font-medium shadow-sm"
      >
        <span className="rounded bg-[#E5484D] px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</span>
        cotizacion-la-serena.pdf
      </motion.div>
    </div>
  );
}

/** Barras Tú vs Estado que crecen al verse. */
export function BarrasPrecio() {
  const filas = [
    { t: "Tú", v: "$2.003.100", w: 0.87, c: "#1F9D55" },
    { t: "Estado", v: "$2.301.000", w: 1, c: "#9AA5B1" },
  ];
  return (
    <div className="w-full max-w-[320px] space-y-4">
      {filas.map((f, i) => (
        <div key={f.t}>
          <div className="mb-1.5 flex justify-between text-footnote">
            <span className="text-label-2">{f.t}</span>
            <span className="font-semibold num">{f.v}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#E9EDF2]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: f.c, originX: 0, width: `${f.w * 100}%` }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.9, ease: SUAVE, delay: 0.15 + i * 0.12 }}
            />
          </div>
        </div>
      ))}
      <p className="text-footnote font-medium text-[#1F7A36]">13% más barato que lo que suele pagar el Estado</p>
    </div>
  );
}

/** Barra segmentada del estado de tus documentos (idea de "storage meter"). */
export function BarraDocumentos() {
  const partes = [
    { t: "Al día", n: 2, c: "#1F9D55" },
    { t: "Por vencer", n: 1, c: "#F5A524" },
    { t: "Vencido", n: 1, c: "#E5484D" },
  ];
  const total = partes.reduce((s, p) => s + p.n, 0);
  return (
    <div className="w-full max-w-[340px] rounded-2xl border border-black/5 bg-white p-5 shadow-[0_12px_32px_-16px_rgb(11_27_43/0.3)]">
      <p className="text-footnote text-label-2">Tus documentos</p>
      <p className="text-title-2 font-semibold num">2 de 4 al día</p>
      <div className="mt-4 flex h-2.5 gap-1 overflow-hidden rounded-full">
        {partes.map((p, i) => (
          <motion.span
            key={p.t}
            className="h-full rounded-full"
            style={{ background: p.c, flexGrow: p.n, originX: 0 }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ type: "spring", stiffness: 160, damping: 22, delay: 0.2 + i * 0.15 }}
          />
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-footnote">
        {partes.map((p) => (
          <li key={p.t} className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: p.c }} aria-hidden />
              {p.t}
            </span>
            <span className="text-label-2 num">
              {p.n} de {total}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
