import posthog from "posthog-js";

export type Evento = "compra_abierta" | "cotizacion_descargada" | "documento_actualizado" | "telegram_conectado" | "busqueda_manual";

/** Anota un evento en PostHog. Si PostHog no está iniciado (sin clave) o falla, no hace nada. */
export function medir(evento: Evento, props?: Record<string, string | number>): void {
  try {
    if (!posthog.__loaded) return;
    posthog.capture(evento, props);
  } catch {
    // Medir nunca debe romper la app.
  }
}
