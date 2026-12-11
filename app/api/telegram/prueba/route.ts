import { NextResponse } from "next/server";
import { clienteServidor, usuarioActual } from "@/lib/supabase/servidor";
import { enviarMensaje } from "@/lib/telegram";

// POST /api/telegram/prueba → manda un mensaje de prueba al Telegram conectado.
export async function POST() {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ ok: false, error: "Entra con tu correo primero." }, { status: 401 });
  const { data } = await (await clienteServidor()).from("perfiles").select("telegram_chat_id").eq("user_id", usuario.id).maybeSingle();
  if (!data?.telegram_chat_id) return NextResponse.json({ ok: false, error: "Primero conecta Telegram." }, { status: 400 });
  const r = await enviarMensaje(
    Number(data.telegram_chat_id),
    "Mensaje de prueba de Licita Simple. Así te van a llegar los avisos de compras que te convienen.",
  );
  if (!r.ok) return NextResponse.json({ ok: false, error: "Telegram no aceptó el mensaje. ¿Bloqueaste al bot?" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
