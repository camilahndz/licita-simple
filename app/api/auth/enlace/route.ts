import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigurado } from "@/lib/supabase/config";

// POST /api/auth/enlace { correo } → Supabase manda el enlace para entrar.
// Se pide desde el servidor con flujo "implicit" para que el enlace sirva aunque el correo se abra
// en otro navegador o en el celular (el flujo PKCE del navegador solo sirve en el mismo navegador).
export async function POST(request: NextRequest) {
  if (!supabaseConfigurado()) return NextResponse.json({ ok: false, error: "sin_supabase" }, { status: 503 });
  const cuerpo = await request.json().catch(() => null);
  const correo = typeof cuerpo?.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 200) {
    return NextResponse.json({ ok: false, error: "correo" }, { status: 400 });
  }
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.auth.signInWithOtp({
    email: correo,
    options: { emailRedirectTo: `${request.nextUrl.origin}/auth/confirmar` },
  });
  if (error) return NextResponse.json({ ok: false, error: error.status === 429 ? "limite" : "envio" }, { status: error.status ?? 500 });
  return NextResponse.json({ ok: true });
}
