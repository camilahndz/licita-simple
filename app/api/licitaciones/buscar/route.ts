import { buscarComprasCoquimbo, ErrorMercadoPublico, estadoBusqueda, hayTicket } from "@/lib/mercadopublico";

// GET /api/licitaciones/buscar → { enCurso, actualizado, pendientes, revisadas, total } (para retomar la espera si cambiaste de pantalla)
export async function GET() {
  return Response.json(await estadoBusqueda());
}

// POST /api/licitaciones/buscar
// Una "tanda": consulta el listado real, pide detalles en fila (con pausa) durante ~3 minutos y guarda en caché.
// Si quedan compras por revisar, la pantalla llama de nuevo (ver components/buscar-ahora.tsx).
export const maxDuration = 300;

export async function POST() {
  if (!hayTicket()) {
    return Response.json({ ok: false, error: "Falta el ticket de Mercado Público en .env.local." }, { status: 400 });
  }
  try {
    const resultado = await buscarComprasCoquimbo();
    return Response.json({ ok: true, resultado });
  } catch (e) {
    const mensaje = e instanceof ErrorMercadoPublico ? e.message : "Algo falló al buscar compras.";
    return Response.json({ ok: false, error: mensaje }, { status: 502 });
  }
}
