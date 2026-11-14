import { buscarComprasCoquimbo, ErrorMercadoPublico, hayTicket } from "@/lib/mercadopublico";

// GET /api/cron/buscar
// Lo llama Vercel Cron cada mañana (ver vercel.json): 3 tandas a horas distintas, para que al abrir
// la app las compras reales ya estén revisadas. Vercel manda "Authorization: Bearer <CRON_SECRET>";
// sin ese secreto, nadie más puede gastar consultas de la API.
export const maxDuration = 300;

export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return Response.json({ ok: false, error: "No autorizado." }, { status: 401 });
  }
  if (!hayTicket()) return Response.json({ ok: false, error: "Falta el ticket de Mercado Público." }, { status: 400 });
  try {
    const r = await buscarComprasCoquimbo();
    return Response.json({ ok: true, revisadas: r.detallesRevisados, total: r.activasEnMunicipios, pendientes: r.pendientes });
  } catch (e) {
    const mensaje = e instanceof ErrorMercadoPublico ? e.message : "Algo falló al buscar compras.";
    return Response.json({ ok: false, error: mensaje }, { status: 502 });
  }
}
