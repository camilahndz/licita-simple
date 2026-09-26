import { comprasDelDia } from "@/lib/compras";

// GET /api/licitaciones?ver=vivo|ejemplo
// Devuelve las compras del rubro ya analizadas. El ticket nunca sale del servidor.
export async function GET(request: Request) {
  const ver = new URL(request.url).searchParams.get("ver") ?? undefined;
  return Response.json(await comprasDelDia(ver));
}
