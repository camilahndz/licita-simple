import { NextResponse } from "next/server";
import { comprasParaAvisar, mensajePrueba } from "@/lib/avisos";
import { analisisParaPerfil } from "@/lib/avisos-servidor";
import { esRubro, TODAS_LAS_COMUNAS } from "@/lib/rubros";
import { clienteServidor, usuarioActual } from "@/lib/supabase/servidor";
import { enviarMensaje } from "@/lib/telegram";

// POST /api/telegram/prueba → manda al Telegram conectado la compra real más conveniente de hoy,
// con el mismo formato que un aviso. No se registra como aviso: el aviso real igual llegará.
export async function POST() {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ ok: false, error: "Entra con tu correo primero." }, { status: 401 });
  const { data } = await (await clienteServidor())
    .from("perfiles")
    .select("telegram_chat_id, rubro, comunas")
    .eq("user_id", usuario.id)
    .maybeSingle();
  if (!data?.telegram_chat_id) return NextResponse.json({ ok: false, error: "Primero conecta Telegram." }, { status: 400 });

  const rubro = esRubro(data.rubro) ? data.rubro : "ferreteria";
  const comunas = Array.isArray(data.comunas) && data.comunas.length ? (data.comunas as string[]) : [...TODAS_LAS_COMUNAS];
  const mejor = await analisisParaPerfil({ rubro, comunas })
    .then((a) => comprasParaAvisar(a, new Set())[0] ?? null)
    .catch(() => null);

  const appUrl = process.env.APP_URL ?? "https://licita-simple.vercel.app";
  const r = await enviarMensaje(Number(data.telegram_chat_id), mensajePrueba(mejor, appUrl));
  if (!r.ok) return NextResponse.json({ ok: false, error: "Telegram no aceptó el mensaje. ¿Bloqueaste al bot?" }, { status: 502 });
  return NextResponse.json({ ok: true, conCompra: mejor !== null });
}
