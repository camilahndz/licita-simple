import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_PERFIL, COOKIE_SESION } from "@/lib/perfil";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteServidor } from "@/lib/supabase/servidor";

// GET /api/sesion?accion=entrar | salir
// "entrar" = probar sin cuenta (cookie de demo). "salir" borra la demo y cierra la sesión del correo.
export async function GET(request: NextRequest) {
  const accion = request.nextUrl.searchParams.get("accion");
  const tienePerfil = !!request.cookies.get(COOKIE_PERFIL)?.value;
  const destino = accion === "entrar" ? (tienePerfil ? "/hoy" : "/empezar") : "/";
  if (accion !== "entrar" && supabaseConfigurado()) {
    await (await clienteServidor()).auth.signOut().catch(() => undefined);
  }
  const res = NextResponse.redirect(new URL(destino, request.nextUrl.origin));
  if (accion === "entrar") {
    res.cookies.set(COOKIE_SESION, "demo", { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  } else {
    res.cookies.delete(COOKIE_SESION);
    res.cookies.delete(COOKIE_PERFIL);
  }
  return res;
}
