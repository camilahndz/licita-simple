import { NextResponse, type NextRequest } from "next/server";
import { rutaInterna } from "@/lib/ruta-segura";

// GET /api/vista?ver=ejemplo|vivo&volver=/ruta
// Guarda en una cookie si la app muestra datos de ejemplo o compras reales, y vuelve a la pantalla.
export function GET(request: NextRequest) {
  const url = request.nextUrl;
  const ver = url.searchParams.get("ver") === "vivo" ? "vivo" : "ejemplo";
  const destino = new URL(rutaInterna(url.searchParams.get("volver")), url.origin);
  const res = NextResponse.redirect(destino);
  res.cookies.set("vista", ver, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
  return res;
}
