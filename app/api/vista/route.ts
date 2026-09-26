import { NextResponse } from "next/server";
import { rutaInterna } from "@/lib/ruta-segura";

// POST /api/vista  (formulario: ver=ejemplo|vivo, volver=/ruta)
// Guarda si la app muestra datos de ejemplo o compras reales y vuelve a la pantalla.
// Es POST a propósito: un enlace (GET) puede ser precargado por Next.js y cambiar el modo sin que nadie lo toque.
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const ver = form?.get("ver") === "vivo" ? "vivo" : "ejemplo";
  const volverCrudo = form?.get("volver");
  const volver = rutaInterna(typeof volverCrudo === "string" ? volverCrudo : null);
  const res = NextResponse.redirect(new URL(volver, request.url), 303);
  res.cookies.set("vista", ver, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
  return res;
}
