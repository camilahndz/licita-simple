"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { medir } from "@/lib/medir";

// Campo para anotar cuándo vence un documento. Guarda al salir del campo (no mientras se escribe el año) y refresca el semáforo.
export function FechaDocumento({ docId, nombre, vence }: { docId: string; nombre: string; vence: string | null }) {
  const router = useRouter();
  const [valor, setValor] = useState(vence?.slice(0, 10) ?? "");
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciar] = useTransition();

  const guardado = useRef(vence?.slice(0, 10) ?? "");

  async function guardar(nuevo: string) {
    if (nuevo === guardado.current) return;
    if (nuevo && Number(nuevo.slice(0, 4)) < 2000) {
      setError("Revisa el año de la fecha.");
      return;
    }
    const anterior = guardado.current;
    guardado.current = nuevo;
    setError(null);
    const r = await fetch("/api/documentos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doc_id: docId, vence: nuevo || null }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (!j?.ok) {
      guardado.current = anterior; // así se puede reintentar con la misma fecha
      setError(j?.error ?? "No pudimos guardar. Intenta de nuevo.");
      return;
    }
    medir("documento_actualizado", { doc_id: docId, con_fecha: nuevo ? 1 : 0 });
    iniciar(() => router.refresh());
  }

  const id = `vence-${docId}`;
  return (
    <div className="mt-3">
      <label htmlFor={id} className="text-subhead font-medium text-label-2">
        {valor ? "Vence el" : "¿Cuándo vence?"}
      </label>
      <div className="mt-1 flex items-center gap-3">
        <input
          id={id}
          type="date"
          value={valor}
          min="2000-01-01"
          max="2100-12-31"
          onChange={(e) => setValor(e.target.value)}
          onBlur={(e) => guardar(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && guardar(e.currentTarget.value)}
          aria-label={`Fecha de vencimiento del ${nombre}`}
          className="min-h-11 rounded-xl border border-separator bg-background px-3 text-body num outline-none focus:border-tint"
        />
        {guardando && <span className="text-footnote text-label-2">Guardando…</span>}
      </div>
      {error && (
        <p className="mt-1 text-footnote text-bad-ink" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
