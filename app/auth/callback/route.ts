import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_PERFIL, COOKIE_SESION, leerPerfil } from "@/lib/perfil";
import { clienteServidor } from "@/lib/supabase/servidor";

// GET /auth/callback → después de abrir la sesión (en /auth/confirmar, o con ?code= del flujo PKCE).
// Crea el perfil si es la primera vez (copiando el de la demo si existía) y manda a "Lo de hoy".
// Sin sesión válida vuelve a /entrar con un aviso.
export async function GET(request: NextRequest) {
  const origen = request.nextUrl.origin;
  const supabase = await clienteServidor();

  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/entrar?error=enlace", origen));
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/entrar?error=enlace", origen));

  const { data: existente } = await supabase.from("perfiles").select("user_id").eq("user_id", user.id).maybeSingle();
  let destino = "/hoy";
  if (!existente) {
    const deLaDemo = leerPerfil(request.cookies.get(COOKIE_PERFIL)?.value);
    if (deLaDemo) {
      await supabase.from("perfiles").insert({ user_id: user.id, negocio: deLaDemo.negocio, rubro: deLaDemo.rubro, comunas: deLaDemo.comunas });
    } else {
      destino = "/empezar"; // primera vez y sin perfil: que elija rubro y comunas
    }
  }
  const res = NextResponse.redirect(new URL(destino, origen));
  res.cookies.delete(COOKIE_SESION); // ya no es la demo
  return res;
}
