"use client";

import { useEffect, useState } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

// Aquí llega el enlace del correo. Supabase deja la sesión en el "#" de la dirección
// (#access_token=...&refresh_token=...). La guardamos en cookies y seguimos a /auth/callback,
// que crea el perfil si es la primera vez.
export default function Confirmar() {
  const [texto, setTexto] = useState("Entrando…");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) {
      window.location.replace("/entrar?error=enlace");
      return;
    }
    clienteNavegador()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => {
        if (error) window.location.replace("/entrar?error=enlace");
        else window.location.replace("/auth/callback");
      })
      .catch(() => setTexto("No pudimos abrir tu sesión. Vuelve a pedir el enlace."));
  }, []);

  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <p className="text-body text-label-2" role="status">
        {texto}
      </p>
    </main>
  );
}
