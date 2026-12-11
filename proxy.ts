import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refresca la sesión de Supabase en cada visita (la sesión del correo dura poco y se renueva aquí).
// Sin variables de Supabase no hace nada: el modo demo sigue igual.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let respuesta = NextResponse.next({ request });
  if (!url || !clave) return respuesta;

  const supabase = createServerClient(url, clave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        for (const { name, value } of lista) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of lista) respuesta.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getUser();
  return respuesta;
}

export const config = {
  // Páginas y rutas de la app; deja fuera archivos estáticos, el cron y el webhook.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/cron|api/telegram/webhook|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
