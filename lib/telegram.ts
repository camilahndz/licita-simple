import "server-only";

// Telegram con fetch directo (sin librería). El token nunca sale del servidor.

/** Envía un mensaje de texto plano. Nunca lanza: si falla devuelve ok:false con el motivo. */
export async function enviarMensaje(chatId: number, texto: string): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, error: "Falta TELEGRAM_BOT_TOKEN" };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: texto, disable_web_page_preview: true }),
    });
    const j = (await r.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
    if (j?.ok) return { ok: true };
    return { ok: false, error: j?.description ?? `HTTP ${r.status}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error de red" };
  }
}

/** De "/start abc123" devuelve "abc123". De cualquier otra cosa, null. */
export function codigoDeStart(texto: string): string | null {
  const m = /^\/start\s+(\S+)$/.exec(texto.trim());
  return m ? m[1] : null;
}
