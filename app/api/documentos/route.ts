import { NextResponse } from "next/server";
import { catalogoDocumentos, leerFechaDocumento } from "@/lib/datos";
import { clienteServidor, usuarioActual } from "@/lib/supabase/servidor";

// POST /api/documentos { doc_id, vence: "YYYY-MM-DD" | null } → guarda la fecha de vencimiento del usuario.
export async function POST(request: Request) {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ ok: false, error: "Entra con tu correo para guardar tus fechas." }, { status: 401 });

  const ids = (await catalogoDocumentos()).map((d) => d.id);
  const fecha = leerFechaDocumento(await request.json().catch(() => null), ids);
  if (!fecha) return NextResponse.json({ ok: false, error: "Revisa la fecha." }, { status: 400 });

  const { error } = await (await clienteServidor())
    .from("documentos")
    .upsert({ user_id: usuario.id, doc_id: fecha.doc_id, vence: fecha.vence, actualizado: new Date().toISOString() }, { onConflict: "user_id,doc_id" });
  if (error) return NextResponse.json({ ok: false, error: "No pudimos guardar. Intenta de nuevo." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
