import { buscarComprasCoquimbo, ErrorMercadoPublico, estadoBusqueda, hayTicket } from "@/lib/mercadopublico";

// GET /api/licitaciones/buscar → { enCurso, actualizado } (para retomar la espera si cambiaste de pantalla)
export async function GET() {
  return Response.json(await estadoBusqueda());
}

// POST /api/licitaciones/buscar
// Consulta el listado real, pide detalles en fila (con pausa) y guarda en caché
// las compras de las municipalidades de la Región de Coquimbo. Puede tardar 1–2 minutos.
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
