"use client";

import { ArrowRight, Check, ChevronLeft, FileSpreadsheet, Hammer, Loader2, PencilRuler, Radar, SprayCan, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { COMUNAS_POR_PROVINCIA, TODAS_LAS_COMUNAS, type RubroId } from "@/lib/rubros";
import { cn } from "@/lib/utils";

interface RubroCorto {
  id: RubroId;
  nombre: string;
  descripcion: string;
  ejemplo: string;
}

const ICONO: Record<RubroId, { Icono: LucideIcon; fondo: string }> = {
  ferreteria: { Icono: Hammer, fondo: "bg-[#ff9500]" },
  libreria: { Icono: PencilRuler, fondo: "bg-[#5e5ce6]" },
  aseo: { Icono: SprayCan, fondo: "bg-[#30b0c7]" },
};

const PASOS = ["Tu rubro", "Tus comunas", "Tus precios"];

/** Primera vez: rubro + nombre → comunas → lista de precios. Guarda el perfil y lleva a "Lo de hoy". */
export function Onboarding({
  rubros,
  productos,
  inicial,
}: {
  rubros: RubroCorto[];
  productos: Record<string, number>;
  inicial: { negocio: string; rubro: RubroId; comunas: string[] } | null;
}) {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [rubro, setRubro] = useState<RubroId>(inicial?.rubro ?? "ferreteria");
  const [negocio, setNegocio] = useState(inicial?.negocio ?? rubros[0].ejemplo);
  const [editado, setEditado] = useState(!!inicial);
  const [comunas, setComunas] = useState<string[]>(inicial?.comunas ?? [...TODAS_LAS_COMUNAS]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actual = rubros.find((r) => r.id === rubro)!;

  function elegirRubro(r: RubroCorto) {
    setRubro(r.id);
    if (!editado) setNegocio(r.ejemplo); // si no escribió su nombre, proponemos el de ejemplo del rubro
  }

  function alternar(c: string) {
    setComunas((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  async function terminar() {
    setGuardando(true);
    setError(null);
    const r = await fetch("/api/perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ negocio, rubro, comunas }),
    }).catch(() => null);
    if (!r?.ok) {
      setError("No pudimos guardar. Inténtalo de nuevo.");
      setGuardando(false);
      return;
    }
    router.push("/hoy");
    router.refresh();
  }

  const puedeSeguir = paso === 0 ? negocio.trim().length > 1 : paso === 1 ? comunas.length > 0 : true;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-5 pb-10 pt-[calc(var(--safe-top)+20px)]">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] bg-tint text-white">
            <Radar className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          <span className="text-headline font-bold tracking-[-0.02em]">Licita Simple</span>
        </span>
        <span className="text-subhead text-label-2 num">
          Paso {paso + 1} de {PASOS.length}
        </span>
      </header>

      {/* Progreso */}
      <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Progreso">
        {PASOS.map((p, i) => (
          <li key={p}>
            <span className={cn("block h-1.5 rounded-full transition-colors duration-300", i <= paso ? "bg-tint" : "bg-fill-strong")} />
            <span className={cn("mt-1.5 block text-caption font-medium", i === paso ? "text-label" : "text-label-2")}>{p}</span>
          </li>
        ))}
      </ol>

      <section key={paso} className="entrada mt-10 flex-1">
        {paso === 0 && (
          <>
            <h1 className="text-large-title font-bold">¿Qué vendes?</h1>
            <p className="mt-2 text-body text-label-2">Así buscamos las compras que tienen tus productos.</p>
            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Rubro">
              {rubros.map((r) => {
                const { Icono, fondo } = ICONO[r.id];
                const on = r.id === rubro;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => elegirRubro(r)}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-group bg-card p-4 text-left transition-shadow duration-200",
                      on ? "shadow-[0_0_0_2px_var(--tint)]" : "hover:shadow-[0_0_0_1px_var(--separator)]",
                    )}
                  >
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-[12px] text-white", fondo)}>
                      <Icono className="size-6" strokeWidth={2} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-headline font-semibold">{r.nombre}</span>
                      <span className="block text-subhead text-label-2">{r.descripcion}</span>
                    </span>
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors",
                        on ? "border-tint bg-tint text-white" : "border-fill-strong",
                      )}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3.2} aria-hidden />}
                    </span>
                  </button>
                );
              })}
              <div className="rounded-group border border-dashed border-separator p-4 text-subhead text-label-2">Otros rubros: pronto.</div>
            </div>

            <label className="mt-8 block">
              <span className="text-subhead font-medium text-label-2">Nombre de tu negocio</span>
              <input
                value={negocio}
                onChange={(e) => {
                  setNegocio(e.target.value);
                  setEditado(true);
                }}
                maxLength={60}
                className="mt-1.5 h-12 w-full rounded-xl bg-card px-4 text-body outline-none transition-shadow focus:shadow-[0_0_0_2px_var(--tint)]"
              />
            </label>
          </>
        )}

        {paso === 1 && (
          <>
            <h1 className="text-large-title font-bold">¿A qué comunas despachas?</h1>
            <p className="mt-2 text-body text-label-2">Solo te mostraremos compras de estas comunas.</p>
            <button
              type="button"
              onClick={() => setComunas(comunas.length === TODAS_LAS_COMUNAS.length ? [] : [...TODAS_LAS_COMUNAS])}
              className="mt-5 min-h-10 text-subhead font-semibold text-tint"
            >
              {comunas.length === TODAS_LAS_COMUNAS.length ? "Quitar todas" : "Elegir todas"}
            </button>
            <div className="mt-2 space-y-5">
              {COMUNAS_POR_PROVINCIA.map((p) => (
                <div key={p.provincia}>
                  <p className="mb-2 text-footnote font-medium text-label-2">Provincia de {p.provincia}</p>
                  <div className="flex flex-wrap gap-2">
                    {p.comunas.map((c) => {
                      const on = comunas.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={on}
                          onClick={() => alternar(c)}
                          className={cn(
                            "flex min-h-10 items-center gap-1.5 rounded-full px-4 text-subhead font-medium transition-colors duration-150",
                            on ? "bg-tint text-white" : "bg-card text-label hover:bg-fill",
                          )}
                        >
                          {on && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {paso === 2 && (
          <>
            <h1 className="text-large-title font-bold">Tus precios</h1>
            <p className="mt-2 text-body text-label-2">Con tu lista vemos qué productos tienes y a qué precio.</p>
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-4 rounded-group bg-card p-4 shadow-[0_0_0_2px_var(--tint)]">
                <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-ok text-white">
                  <FileSpreadsheet className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-headline font-semibold">Usar la lista de ejemplo</span>
                  <span className="block text-subhead text-label-2 num">
                    {productos[rubro]} productos de «{actual.ejemplo}»
                  </span>
                </span>
                <span className="grid size-6 place-items-center rounded-full bg-tint text-white">
                  <Check className="size-3.5" strokeWidth={3.2} aria-hidden />
                </span>
              </div>
              <div className="rounded-group border border-dashed border-separator p-4">
                <p className="text-headline font-semibold text-label-2">Subir mi planilla</p>
                <p className="text-subhead text-label-2">Podrás hacerlo después en «Mi negocio».</p>
              </div>
            </div>
          </>
        )}
      </section>

      {error && (
        <p role="alert" className="mb-3 text-center text-subhead font-medium text-bad-ink">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        {paso > 0 && (
          <button
            type="button"
            onClick={() => setPaso(paso - 1)}
            className="flex min-h-[52px] items-center gap-1 rounded-full px-4 text-headline font-medium text-tint hover:bg-tint-soft"
          >
            <ChevronLeft className="size-5" strokeWidth={2.4} aria-hidden />
            Atrás
          </button>
        )}
        <button
          type="button"
          disabled={!puedeSeguir || guardando}
          onClick={() => (paso < PASOS.length - 1 ? setPaso(paso + 1) : terminar())}
          className="ml-auto flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-tint px-6 text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98] disabled:opacity-40 sm:flex-none sm:px-8"
        >
          {guardando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
          {paso < PASOS.length - 1 ? "Seguir" : "Ver las compras de hoy"}
          {!guardando && <ArrowRight className="size-5" aria-hidden />}
        </button>
      </div>
    </main>
  );
}
