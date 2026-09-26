import { unaCompra } from "@/lib/compras";

// GET /api/licitaciones/CODIGO -> detalle analizado (demo o real, desde caché si existe).
export async function GET(_req: Request, ctx: RouteContext<"/api/licitaciones/[codigo]">) {
  const { codigo } = await ctx.params;
  const analisis = await unaCompra(decodeURIComponent(codigo));
  if (!analisis) return Response.json({ error: "No encontramos esa compra." }, { status: 404 });
  return Response.json(analisis);
}
