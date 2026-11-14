"use client";

import { Check, FileText, PaintRoller, Pause, Play, Radar, ShieldCheck, TriangleAlert, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// La portada actúa lo que hace la app, en bucle:
// 0 Busca → 1 Compara → 2 Calcula → 3 Cotiza. Se puede pausar y saltar a un paso.
const PASOS = ["Busca", "Compara", "Calcula", "Cotiza"] as const;
const DURACION = [2800, 2600, 4000, 2800]; // "Calcula" (el monto) es el momento clave: dura más
const PRODUCTOS = ["Pintura látex", "Esmalte", "Rodillos", "Brochas", "Diluyente"];
const MONTO = 2_095_500;

const clp = (n: number) => "$" + Math.round(n).toLocaleString("es-CL");

export function DemoAnimada() {
  const raiz = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState(0);
  const [visible, setVisible] = useState(true);
  const [quieto, setQuieto] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [monto, setMonto] = useState(0);

  // Saltar a un paso: lo deja quieto ahí para poder leerlo.
  const irA = (i: number) => {
    setPaso(i);
    setMonto(i >= 2 ? MONTO : 0);
    setPausado(true);
  };

  // "Reducir movimiento": se queda en la escena que mejor explica (Calcula).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => {
      setQuieto(mq.matches);
      if (mq.matches) {
        setPaso(2);
        setMonto(MONTO);
      }
    };
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  // Pausa cuando no se ve (fuera de pantalla o pestaña oculta).
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden), { threshold: 0.2 });
    obs.observe(el);
    const alCambiar = () => {
      const r = el.getBoundingClientRect();
      setVisible(!document.hidden && r.bottom > 0 && r.top < window.innerHeight);
    };
    document.addEventListener("visibilitychange", alCambiar);
    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", alCambiar);
    };
  }, []);

  // Avance de escenas.
  useEffect(() => {
    if (quieto || !visible || pausado) return;
    const t = setTimeout(() => {
      const siguiente = (paso + 1) % PASOS.length;
      if (siguiente === 0) setMonto(0); // vuelve a empezar: el monto parte de cero
      setPaso(siguiente);
    }, DURACION[paso]);
    return () => clearTimeout(t);
  }, [paso, visible, quieto, pausado]);

  // El monto "sube" en la escena Calcula.
  useEffect(() => {
    if (quieto || paso !== 2) return;
    let raf = 0;
    const inicio = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - inicio) / 1100);
      setMonto(MONTO * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paso, quieto]);

  return (
    <section ref={raiz} className="relative mx-auto w-full max-w-[460px] lg:mr-0" aria-label="Demostración de la app">
      <div className="overflow-hidden rounded-[30px] bg-card shadow-[0_2px_4px_rgb(0_0_0/0.04),0_40px_80px_-30px_rgb(0_0_0/0.3)]">
        <div className="relative h-[372px]">
          <EscenaDetecta activa={paso === 0} />
          <EscenaCruce activa={paso === 1 || paso === 2} calcula={paso === 2} monto={monto} />
          <EscenaCotiza activa={paso === 3} />
        </div>

        {/* Pasos: se pueden tocar. Pausa a la derecha (WCAG 2.2.2). */}
        <div className="flex items-center gap-2 border-t border-separator py-1.5 pl-3 pr-2">
          <ol className="grid flex-1 grid-cols-4 gap-1">
            {PASOS.map((p, i) => (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => irA(i)}
                  aria-current={i === paso ? "step" : undefined}
                  className="flex min-h-11 w-full flex-col justify-center rounded-xl px-2 text-left transition-colors duration-200 hover:bg-fill"
                >
                  <span className="block h-1 w-full overflow-hidden rounded-full bg-fill-strong">
                    <span
                      key={`${i}-${paso}-${pausado}`}
                      className={cn(
                        "block h-full rounded-full bg-tint",
                        i < paso && "w-full",
                        i > paso && "w-0",
                        i === paso && (quieto || pausado ? "w-full" : "demo-progreso"),
                      )}
                      style={
                        i === paso && !quieto && !pausado
                          ? { animationDuration: `${DURACION[i]}ms`, animationPlayState: visible ? "running" : "paused" }
                          : undefined
                      }
                    />
                  </span>
                  <span className={cn("mt-1.5 block text-footnote font-semibold transition-colors", i === paso ? "text-label" : "text-label-2")}>
                    {p}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {!quieto && (
            <button
              type="button"
              onClick={() => setPausado((v) => !v)}
              aria-label={pausado ? "Reanudar la demostración" : "Pausar la demostración"}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-fill text-label transition-colors duration-200 hover:bg-fill-strong"
            >
              {pausado ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}
            </button>
          )}
        </div>
      </div>

      {/* Tarjeta flotante: documentos */}
      <div aria-hidden className="vidrio-liquido absolute -right-3 -top-5 hidden items-center gap-2 rounded-full px-3.5 py-2 text-footnote font-semibold sm:flex">
        <span className="grid size-5 place-items-center rounded-full bg-ok text-white">
          <ShieldCheck className="size-3" strokeWidth={3} aria-hidden />
        </span>
        Documentos al día
      </div>
    </section>
  );
}

function Escena({ activa, children, className }: { activa: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden={!activa}
      className={cn(
        "absolute inset-0 p-5 transition-[opacity,transform,filter,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
        activa ? "visible opacity-100 blur-0" : "pointer-events-none invisible translate-y-2 opacity-0 blur-[3px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

const FEED = [
  { comuna: "Illapel", que: "Luminarias LED para alumbrado", Icono: TriangleAlert, color: "bg-[#e6a700]", descarta: true },
  { comuna: "Andacollo", que: "Cascos y lentes de seguridad", Icono: Wrench, color: "bg-[#8e8e93]", descarta: true },
  { comuna: "La Serena", que: "120 galones de pintura y accesorios", Icono: PaintRoller, color: "bg-[#ff9500]", descarta: false },
];

function EscenaDetecta({ activa }: { activa: boolean }) {
  return (
    <Escena activa={activa}>
      <p className="flex items-center gap-2 text-subhead font-semibold text-label-2">
        <Radar className="size-4 text-tint" aria-hidden />
        Revisando 15 municipalidades…
      </p>
      <ul className="mt-4 space-y-2.5">
        {FEED.map((f, i) => (
          <li
            key={f.comuna}
            style={{ animationDelay: `${i * 260}ms` }}
            className={cn(
              "flex items-center gap-3 rounded-2xl p-3 transition-all duration-500",
              activa && "demo-llega",
              f.descarta ? "bg-fill" : "bg-fill",
              activa && f.descarta && "demo-descarta",
              activa && !f.descarta && "demo-elegida",
            )}
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-[11px] text-white", f.color)}>
              <f.Icono className="size-5" strokeWidth={2} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-headline font-semibold">{f.comuna}</p>
              <p className="truncate text-subhead text-label-2">{f.que}</p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold",
                f.descarta ? "demo-etiqueta bg-gray-soft text-label-2" : "demo-etiqueta bg-ok-soft text-ok-ink",
              )}
              style={{ animationDelay: `${1200 + i * 120}ms` }}
            >
              {f.descarta ? "No es tu rubro" : "Tu rubro"}
            </span>
          </li>
        ))}
      </ul>
    </Escena>
  );
}

function EscenaCruce({ activa, calcula, monto }: { activa: boolean; calcula: boolean; monto: number }) {
  return (
    <Escena activa={activa}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-subhead font-semibold text-label-2">{calcula ? "¿Te conviene postular?" : "Comparando con tus productos…"}</p>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2.5 py-1 text-subhead font-semibold text-ok-ink transition-all duration-500",
            calcula ? "scale-100 opacity-100" : "scale-75 opacity-0",
          )}
        >
          <span className="size-2 rounded-full bg-ok" aria-hidden />
          Muy buena
        </span>
      </div>
      <p className="mt-3 text-title-2 font-semibold leading-snug">La Municipalidad de La Serena necesita 120 galones de pintura</p>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {PRODUCTOS.map((p, i) => (
          <li
            key={p}
            style={{ transitionDelay: activa && !calcula ? `${250 + i * 300}ms` : "0ms" }}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-footnote font-medium transition-colors duration-300",
              activa ? "bg-ok-soft text-ok-ink" : "bg-fill text-label-3",
            )}
          >
            <Check
              className={cn("size-3.5 transition-transform duration-300", activa ? "scale-100" : "scale-0")}
              style={{ transitionDelay: activa && !calcula ? `${250 + i * 300}ms` : "0ms" }}
              strokeWidth={3}
              aria-hidden
            />
            {p}
          </li>
        ))}
      </ul>

      {/* Siempre visible: en "Compara" ya dice cuánto tienes; en "Calcula" aparece el monto. */}
      <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4 rounded-2xl bg-fill px-4 py-4">
        <div>
          <p className="text-footnote text-label-2">Podrías vender</p>
          <p
            className={cn(
              "text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] num transition-colors duration-300",
              !calcula && "text-label-3",
            )}
          >
            {calcula ? clp(monto) : "—"}
          </p>
          <p className={cn("text-footnote text-label-2 transition-opacity duration-300", calcula ? "opacity-100" : "opacity-0")}>
            10% menos de lo que suele pagar la municipalidad
          </p>
        </div>
        <div className="text-right">
          <p className="text-footnote text-label-2">Tienes</p>
          <p className="text-title-3 font-semibold num">5 de 5</p>
        </div>
      </div>
    </Escena>
  );
}

function EscenaCotiza({ activa }: { activa: boolean }) {
  const lineas = [
    ["Pintura látex", "120 galones", "$1.198.800"],
    ["Esmalte sintético", "30 galones", "$479.700"],
    ["Rodillos y brochas", "140 unidades", "$324.600"],
  ];
  return (
    <Escena activa={activa}>
      <div className={cn("rounded-2xl border border-separator p-4 transition-transform duration-700", activa ? "rotate-0" : "rotate-[-2deg]")}>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-headline font-semibold">
            <FileText className="size-5 text-tint" aria-hidden />
            Cotización
          </p>
          <span className="text-footnote text-label-2">La Municipalidad de La Serena</span>
        </div>
        <ul className="mt-3 divide-y divide-separator">
          {lineas.map(([p, c, t], i) => (
            <li
              key={p}
              style={{ transitionDelay: activa ? `${200 + i * 160}ms` : "0ms" }}
              className={cn("flex items-baseline justify-between gap-3 py-2 transition-all duration-500", activa ? "opacity-100" : "translate-x-2 opacity-0")}
            >
              <span className="min-w-0">
                <span className="block text-subhead font-medium">{p}</span>
                <span className="block text-caption text-label-2">{c}</span>
              </span>
              <span className="text-subhead font-semibold num">{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-baseline justify-between border-t border-separator pt-3">
          <span className="text-subhead text-label-2">Total con IVA</span>
          <span className="text-title-3 font-semibold num">$2.493.645</span>
        </div>
      </div>
      <div
        className={cn(
          "mt-4 flex items-center justify-between rounded-2xl bg-ok-soft px-4 py-3 transition-all delay-700 duration-500",
          activa ? "scale-100 opacity-100" : "scale-95 opacity-0",
        )}
      >
        <span className="flex items-center gap-2 text-headline font-semibold text-ok-ink">
          <span className="grid size-6 place-items-center rounded-full bg-ok text-white">
            <Check className="size-4" strokeWidth={3.2} aria-hidden />
          </span>
          Lista para enviar
        </span>
        <span className="rounded-full bg-card px-2.5 py-1 text-caption font-semibold text-label-2">PDF</span>
      </div>
    </Escena>
  );
}
