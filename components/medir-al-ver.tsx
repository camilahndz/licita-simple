"use client";

import { useEffect } from "react";
import { type Evento, medir } from "@/lib/medir";

// Anota un evento cuando se muestra la pantalla. Con unaVez, solo la primera vez en este navegador.
export function MedirAlVer({ evento, props, unaVez = false }: { evento: Evento; props?: Record<string, string | number>; unaVez?: boolean }) {
  const datos = JSON.stringify(props ?? {});
  useEffect(() => {
    const marca = `medido:${evento}`;
    if (unaVez) {
      try {
        if (localStorage.getItem(marca)) return;
        localStorage.setItem(marca, "1");
      } catch {}
    }
    // PostHog se inicia en el mismo ciclo; esperamos un momento para no perder el evento.
    const t = setTimeout(() => medir(evento, JSON.parse(datos)), 500);
    return () => clearTimeout(t);
  }, [evento, datos, unaVez]);
  return null;
}
