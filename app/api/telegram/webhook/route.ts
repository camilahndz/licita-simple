import { NextResponse } from "next/server";
import { clienteAdmin } from "@/lib/supabase/admin";
import { codigoDeStart, enviarMensaje } from "@/lib/telegram";

// POST /api/telegram/webhook ← Telegram avisa aquí cada mensaje que recibe el bot.
// Con "/start <código>" conecta ese chat al perfil que pidió el código en "Mi negocio".
// Siempre responde 200 a Telegram (si no, Telegram reintenta sin parar).
export async function POST(request: Request) {
  const secreto = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secreto || request.headers.get("x-telegram-bot-api-secret-token") !== secreto) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const update = (await request.json().catch(() => null)) as { message?: { text?: string; chat?: { id?: number } } } | null;
  const texto = update?.message?.text ?? "";
  const chatId = update?.message?.chat?.id;
  if (!chatId) return NextResponse.json({ ok: true });

  const codigo = codigoDeStart(texto);
  try {
    if (codigo) {
      const { data } = await clienteAdmin()
        .from("perfiles")
        .update({ telegram_chat_id: chatId, telegram_codigo: null })
        .eq("telegram_codigo", codigo)
        .select("user_id");
      if (data?.length) {
        await enviarMensaje(chatId, "Listo, desde ahora te aviso aquí las compras que te convienen.");
      } else {
        await enviarMensaje(chatId, "Ese enlace ya no sirve. Vuelve a tocar \"Conectar Telegram\" en Mi negocio.");
      }
    } else if (texto.trim().startsWith("/start")) {
      await enviarMensaje(chatId, "Hola. Para recibir avisos, entra a Licita Simple → Mi negocio → Conectar Telegram.");
    }
  } catch {
    // Supabase caído: no hay nada más que hacer; Telegram igual recibe 200.
  }
  return NextResponse.json({ ok: true });
}
