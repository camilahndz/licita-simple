import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { clienteServidor, usuarioActual } from "@/lib/supabase/servidor";

// GET /api/telegram/conectar → genera un código de un solo uso y abre el bot con /start <código>.
export async function GET(request: NextRequest) {
  const origen = request.nextUrl.origin;
  const bot = process.env.TELEGRAM_BOT_USERNAME;
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.redirect(new URL("/entrar", origen));
  if (!bot) return NextResponse.redirect(new URL("/mi-negocio?telegram=sin_bot", origen));

  const codigo = randomBytes(16).toString("hex"); // 32 caracteres, imposible de adivinar
  const { error } = await (await clienteServidor()).from("perfiles").update({ telegram_codigo: codigo }).eq("user_id", usuario.id);
  if (error) return NextResponse.redirect(new URL("/mi-negocio?telegram=error", origen));
  return NextResponse.redirect(`https://t.me/${bot}?start=${codigo}`);
}
