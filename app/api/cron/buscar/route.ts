import { enviarAvisosNuevas, registrarCorrida } from "@/lib/avisos-servidor";
import { cronAutorizado } from "@/lib/cron-auth";
import { buscarComprasCoquimbo, ErrorMercadoPublico, hayTicket } from "@/lib/mercadopublico";
import { supabaseConfigurado } from "@/lib/supabase/config";

// GET /api/cron/buscar?tanda=N&origen=github
// Lo llama GitHub Actions cada 6 horas (.github/workflows/buscar.yml), en 3 tandas seguidas:
// cada tanda revisa detalles hasta gastar su tiempo y la siguiente sigue donde quedó.
// Después de buscar, avisa por Telegram las compras "Muy buena" nuevas. Si la búsqueda falla,
// la corrida queda registrada con el error y NO se envían avisos.
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!cronAutorizado(request)) return Response.json({ ok: false, error: "No autorizado." }, { status: 401 });
  if (!hayTicket()) return Response.json({ ok: false, error: "Falta el ticket de Mercado Público." }, { status: 400 });

  const origen = new URL(request.url).searchParams.get("origen") === "github" ? "github" : "manual";
  const cerrar = await registrarCorrida(origen);
  let r;
  try {
    r = await buscarComprasCoquimbo();
  } catch (e) {
    const mensaje = e instanceof ErrorMercadoPublico ? e.message : "Algo falló al buscar compras.";
    await cerrar({ error: mensaje }).catch(() => undefined);
    return Response.json({ ok: false, error: mensaje }, { status: 502 });
  }

  let avisos = 0;
  let errorAvisos: string | undefined;
  if (supabaseConfigurado()) {
    try {
      avisos = await enviarAvisosNuevas();
    } catch (e) {
      errorAvisos = `Avisos: ${e instanceof Error ? e.message : "falló el envío"}`;
    }
  }
  await cerrar({ revisadas: r.detallesRevisados, pendientes: r.pendientes, avisos, error: errorAvisos }).catch(() => undefined);
  return Response.json({ ok: true, revisadas: r.detallesRevisados, total: r.activasEnMunicipios, pendientes: r.pendientes, avisos });
}
