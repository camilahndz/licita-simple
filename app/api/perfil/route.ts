import { NextResponse } from "next/server";
import { COOKIE_PERFIL, leerPerfil } from "@/lib/perfil";

// POST /api/perfil  { negocio, rubro, comunas }  → guarda el perfil de la demo en una cookie.
export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => null);
  const perfil = leerPerfil(JSON.stringify(cuerpo ?? {}));
  if (!perfil) return NextResponse.json({ ok: false, error: "Elige un rubro." }, { status: 400 });
  const res = NextResponse.json({ ok: true, perfil });
  res.cookies.set(COOKIE_PERFIL, JSON.stringify(perfil), { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 180 });
  return res;
}
