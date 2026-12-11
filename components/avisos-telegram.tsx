"use client";

import { useState } from "react";

// Botón "Enviarme un mensaje de prueba" (solo con Telegram conectado).
export function PruebaTelegram() {
  const [estado, setEstado] = useState<{ tipo: "listo" | "enviando" | "ok" } | { tipo: "error"; texto: string }>({ tipo: "listo" });

  async function probar() {
    setEstado({ tipo: "enviando" });
    const r = await fetch("/api/telegram/prueba", { method: "POST" }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    setEstado(j?.ok ? { tipo: "ok" } : { tipo: "error", texto: j?.error ?? "No pudimos enviar el mensaje." });
  }

  return (
    <div className="px-4 pb-4">
      <button
        type="button"
        onClick={probar}
        disabled={estado.tipo === "enviando"}
        className="min-h-11 rounded-full bg-fill px-4 text-body font-medium text-tint transition-opacity hover:opacity-80 disabled:opacity-50"
      >
        {estado.tipo === "enviando" ? "Enviando…" : "Enviarme un mensaje de prueba"}
      </button>
      {estado.tipo === "ok" && (
        <p className="mt-2 text-footnote text-ok-ink" role="status">
          Listo, revisa tu Telegram.
        </p>
      )}
      {estado.tipo === "error" && (
        <p className="mt-2 text-footnote text-bad-ink" role="alert">
          {estado.texto}
        </p>
      )}
    </div>
  );
}
