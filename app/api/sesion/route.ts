import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_PERFIL, COOKIE_SESION } from "@/lib/perfil";

// GET /api/sesion?accion=entrar | salir
// Demo sin contraseña: "entrar" deja una cookie de sesión; "salir" borra sesión y perfil.
export function GET(request: NextRequest) {
  const accion = request.nextUrl.searchParams.get("accion");
  const tienePerfil = !!request.cookies.get(COOKIE_PERFIL)?.value;
  const destino = accion === "entrar" ? (tienePerfil ? "/hoy" : "/empezar") : "/";
  const res = NextResponse.redirect(new URL(destino, request.nextUrl.origin));
  if (accion === "entrar") {
    res.cookies.set(COOKIE_SESION, "demo", { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  } else {
    res.cookies.delete(COOKIE_SESION);
    res.cookies.delete(COOKIE_PERFIL);
  }
  return res;
}
