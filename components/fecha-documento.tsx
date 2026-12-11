"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { medir } from "@/lib/medir";

// Campo para anotar cuándo vence un documento. Guarda al cambiar la fecha y refresca el semáforo.
export function FechaDocumento({ docId, nombre, vence }: { docId: string; nombre: string; vence: string | null }) {
  const router = useRouter();
  const [valor, setValor] = useState(vence?.slice(0, 10) ?? "");
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciar] = useTransition();

  async function guardar(nuevo: string) {
    setValor(nuevo);
    setError(null);
    const r = await fetch("/api/documentos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doc_id: docId, vence: nuevo || null }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (!j?.ok) {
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
          onChange={(e) => guardar(e.target.value)}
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
