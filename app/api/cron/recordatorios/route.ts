import { enviarRecordatoriosYDocumentos } from "@/lib/avisos-servidor";
import { cronAutorizado } from "@/lib/cron-auth";
import { supabaseConfigurado } from "@/lib/supabase/config";

// GET /api/cron/recordatorios ← GitHub Actions, una vez al día a las 09:00 de Chile.
// Recuerda las compras "Muy buena" que cierran en 2 días y avisa documentos por vencer o vencidos.
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!cronAutorizado(request)) return Response.json({ ok: false, error: "No autorizado." }, { status: 401 });
  if (!supabaseConfigurado()) return Response.json({ ok: true, avisos: 0, nota: "Sin Supabase no hay usuarios a quienes avisar." });
  try {
    const avisos = await enviarRecordatoriosYDocumentos();
    return Response.json({ ok: true, avisos });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "Falló el envío." }, { status: 500 });
  }
}
