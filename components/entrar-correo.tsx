"use client";

import { Mail } from "lucide-react";
import { useState } from "react";

type Estado = { tipo: "listo" } | { tipo: "enviando" } | { tipo: "enviado"; correo: string } | { tipo: "error"; texto: string };

// "Entrar con mi correo": Supabase manda un enlace; al abrirlo se entra sin contraseña.
export function EntrarCorreo() {
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const limpio = correo.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      setEstado({ tipo: "error", texto: "Revisa el correo, parece que le falta algo." });
      return;
    }
    setEstado({ tipo: "enviando" });
    const r = await fetch("/api/auth/enlace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo: limpio }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (!j?.ok) {
      setEstado({
        tipo: "error",
        texto: j?.error === "limite" ? "Pediste muchos enlaces seguidos. Espera un minuto y vuelve a intentar." : "No pudimos mandar el enlace. Intenta de nuevo en un rato.",
      });
      return;
    }
    setEstado({ tipo: "enviado", correo: limpio });
  }

  if (estado.tipo === "enviado") {
    return (
      <div className="mt-10 rounded-2xl bg-fill px-4 py-4 text-body" role="status">
        <p className="font-semibold">Te mandamos un enlace a tu correo</p>
        <p className="mt-1 text-subhead text-label-2">
          Abre el correo que llegó a {estado.correo} y toca el enlace para entrar. Si no aparece, revisa la carpeta de spam.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-10 flex flex-col gap-3" noValidate>
      <label htmlFor="correo" className="text-subhead font-medium text-label-2">
        Tu correo
      </label>
      <input
        id="correo"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="nombre@correo.cl"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        className="min-h-[52px] rounded-2xl border border-separator bg-background px-4 text-body outline-none focus:border-tint"
      />
      <button
        type="submit"
        disabled={estado.tipo === "enviando"}
        className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-tint text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
      >
        <Mail className="size-5" aria-hidden />
        {estado.tipo === "enviando" ? "Enviando enlace…" : "Entrar con mi correo"}
      </button>
      {estado.tipo === "error" && (
        <p className="text-subhead text-bad-ink" role="alert">
          {estado.texto}
        </p>
      )}
    </form>
  );
}
