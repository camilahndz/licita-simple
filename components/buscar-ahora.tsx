"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Se guarda en la pestaña del navegador que hay una búsqueda en curso,
// para retomar la espera si la persona cambia de pantalla y vuelve.
const CLAVE = "licita.busqueda-desde";
const MAX_MS = 5 * 60_000;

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

/** Llama a /api/licitaciones/buscar (servidor) y refresca la pantalla al terminar. */
export function BuscarAhora({ texto = "Buscar compras nuevas" }: { texto?: string }) {
  const router = useRouter();
  const [inicio, setInicio] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const terminar = useCallback(() => {
    guardarInicio(null);
    setInicio(null);
    router.refresh();
  }, [router]);

  // Al volver a la pantalla: si había una búsqueda en curso, seguir esperándola.
  useEffect(() => {
    const previo = leerInicio();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage solo existe en el navegador
    if (previo) setInicio(previo);
  }, []);

  // Mientras se busca, preguntar cada 5 s si ya terminó (sirve aunque se haya cambiado de pantalla).
  useEffect(() => {
    if (!inicio) return;
    const id = setInterval(async () => {
      const r = await fetch("/api/licitaciones/buscar", { cache: "no-store" }).then((x) => x.json()).catch(() => null);
      const listo = r?.actualizado && new Date(r.actualizado).getTime() >= inicio;
      if (listo || Date.now() - inicio > MAX_MS) terminar();
    }, 5000);
    return () => clearInterval(id);
  }, [inicio, terminar]);

  async function buscar() {
    const ahora = Date.now();
    guardarInicio(ahora);
    setInicio(ahora);
    setError(null);
    try {
      const r = await fetch("/api/licitaciones/buscar", { method: "POST" });
      const j = await r.json();
      if (!j.ok) setError(j.error ?? "No se pudo buscar.");
    } catch {
      setError("Se cortó la conexión. Si la búsqueda alcanzó a terminar, verás las compras al recargar.");
    } finally {
      terminar();
    }
  }

  const buscando = inicio !== null;
  return (
    <div>
      <Button onClick={buscar} disabled={buscando} className="h-12 w-full rounded-full text-headline font-semibold">
        {buscando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <RefreshCw className="size-5" aria-hidden />}
        {buscando ? "Revisando compras…" : texto}
      </Button>
      {buscando && (
        <p className="mt-2 text-center text-footnote text-label-2" aria-live="polite">
          Tarda 1 a 3 minutos: Mercado Público solo deja consultar de a una compra. Puedes cambiar de pantalla y volver.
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
