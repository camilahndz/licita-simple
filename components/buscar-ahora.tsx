"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Llama a /api/licitaciones/buscar (servidor) y refresca la pantalla. */
export function BuscarAhora({ texto = "Buscar compras nuevas" }: { texto?: string }) {
  const router = useRouter();
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function buscar() {
    setBuscando(true);
    setError(null);
    try {
      const r = await fetch("/api/licitaciones/buscar", { method: "POST" });
      const j = await r.json();
      if (!j.ok) setError(j.error ?? "No se pudo buscar.");
      startTransition(() => router.refresh());
    } catch {
      setError("Sin conexión. Revisa tu internet e inténtalo de nuevo.");
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div>
      <Button onClick={buscar} disabled={buscando} className="h-12 w-full rounded-full text-headline font-semibold">
        {buscando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <RefreshCw className="size-5" aria-hidden />}
        {buscando ? "Revisando compras…" : texto}
      </Button>
      {buscando && (
        <p className="mt-2 text-center text-footnote text-label-2">
          Tarda 1 a 2 minutos: Mercado Público solo deja consultar de a una compra. No cierres esta pantalla.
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
