"use client";

import { medir } from "@/lib/medir";
import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// La búsqueda va en "tandas" de ~3 minutos (Mercado Público obliga a consultar de a una compra).
// Este botón lanza tandas seguidas hasta revisar todas las compras abiertas.
// Se guarda en la pestaña que hay una búsqueda en curso, para retomarla si la persona cambia de pantalla y vuelve.
const CLAVE = "licita.busqueda-desde";
const MAX_MS = 20 * 60_000; // tope de seguridad para toda la búsqueda
const MAX_TANDAS = 8;

type Estado = { actualizado: string | null; pendientes: number | null; revisadas: number | null; total: number | null };
type Avance = { revisadas: number; total: number } | null;

function leerInicio() {
  try {
    const v = Number(sessionStorage.getItem(CLAVE));
    return v && Date.now() - v < MAX_MS ? v : null;
  } catch {
    return null;
  }
}
function guardarInicio(v: number | null) {
  try {
    if (v) sessionStorage.setItem(CLAVE, String(v));
    else sessionStorage.removeItem(CLAVE);
  } catch {}
}

/** Llama a /api/licitaciones/buscar (servidor) en tandas y refresca la pantalla después de cada una. */
export function BuscarAhora({ texto = "Buscar compras nuevas" }: { texto?: string }) {
  const router = useRouter();
  const [inicio, setInicio] = useState<number | null>(null);
  const [avance, setAvance] = useState<Avance>(null);
  const [error, setError] = useState<string | null>(null);
  const corriendo = useRef(false); // evita dos ciclos de tandas a la vez

  const terminar = useCallback(() => {
    corriendo.current = false;
    guardarInicio(null);
    setInicio(null);
    setAvance(null);
    router.refresh();
  }, [router]);

  /** Tandas seguidas hasta que no queden compras por revisar (o no haya avance). */
  const seguir = useCallback(
    async (desde: number) => {
      if (corriendo.current) return;
      corriendo.current = true;
      let anterior = Infinity;
      try {
        for (let i = 0; i < MAX_TANDAS && Date.now() - desde < MAX_MS; i++) {
          const r = await fetch("/api/licitaciones/buscar", { method: "POST" });
          const j = await r.json();
          if (!j.ok) {
            setError(j.error ?? "No se pudo buscar.");
            break;
          }
          const { pendientes, detallesRevisados, activasEnMunicipios } = j.resultado;
          setAvance({ revisadas: detallesRevisados, total: activasEnMunicipios });
          router.refresh(); // muestra lo encontrado hasta ahora, sin esperar al final
          if (!pendientes || pendientes >= anterior) break;
          anterior = pendientes;
        }
      } catch {
        setError("Se cortó la conexión. Lo revisado hasta ahora quedó guardado: puedes seguir buscando.");
      } finally {
        terminar();
      }
    },
    [router, terminar],
  );

  // Al volver a la pantalla: si había una búsqueda en curso, esperar a que termine la tanda y seguir con las que falten.
  useEffect(() => {
    const previo = leerInicio();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage solo existe en el navegador
    if (previo) setInicio(previo);
  }, []);

  useEffect(() => {
    if (!inicio || corriendo.current) return;
    const id = setInterval(async () => {
      if (corriendo.current) return clearInterval(id);
      const r: Estado | null = await fetch("/api/licitaciones/buscar", { cache: "no-store" })
        .then((x) => x.json())
        .catch(() => null);
      if (r?.revisadas != null && r.total != null) setAvance({ revisadas: r.revisadas, total: r.total });
      const tandaLista = r?.actualizado && new Date(r.actualizado).getTime() >= inicio;
      if (Date.now() - inicio > MAX_MS) terminar();
      else if (tandaLista) {
        clearInterval(id);
        if (r?.pendientes) seguir(inicio);
        else terminar();
      }
    }, 5000);
    return () => clearInterval(id);
  }, [inicio, seguir, terminar]);

  function buscar() {
    const ahora = Date.now();
    guardarInicio(ahora);
    setInicio(ahora);
    setAvance(null);
    setError(null);
    medir("busqueda_manual");
    seguir(ahora);
  }

  const buscando = inicio !== null;
  return (
    <div>
      <Button onClick={buscar} disabled={buscando} className="h-12 w-full rounded-full text-headline font-semibold">
        {buscando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <RefreshCw className="size-5" aria-hidden />}
        {buscando ? (avance ? `Revisando… ${avance.revisadas} de ${avance.total}` : "Revisando compras…") : texto}
      </Button>
      {buscando && (
        <p className="mt-2 text-center text-footnote text-label-2" aria-live="polite">
          La primera vez tarda unos 10 minutos: Mercado Público solo deja consultar de a una compra. Puedes cambiar de pantalla y volver.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-center text-footnote font-medium text-bad-ink">
          {error}
        </p>
      )}
    </div>
  );
}
