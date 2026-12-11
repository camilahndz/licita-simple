import "server-only";
import { analizar } from "./analisis";
import {
  comprasParaAvisar,
  comprasParaRecordar,
  documentosParaAvisar,
  mensajeDocumento,
  mensajeNuevaCompra,
  mensajeRecordatorio,
  mensajeResumen,
} from "./avisos";
import { cargarListaPrecios, cargarPreciosReferencia, catalogoDocumentos, combinarDocumentos, type DocCatalogo } from "./datos";
import { comprasRealesGuardadas } from "./mercadopublico";
import { RUBROS, type RubroId } from "./rubros";
import { clienteAdmin } from "./supabase/admin";
import { supabaseConfigurado } from "./supabase/config";
import { enviarMensaje } from "./telegram";
import type { Analisis } from "./tipos";

// Envío de avisos por Telegram desde el cron. Regla de oro: el mismo aviso nunca llega dos veces.
// Por eso se registra en la tabla "avisos" ANTES de enviar (la tabla tiene restricción única
// usuario+clave+tipo) y solo se envía si el registro era nuevo. Si Telegram falla, se borra el
// registro para reintentar en la próxima corrida.

export type TipoAviso = "nueva" | "cierre" | "doc_30" | "doc_vencido";

export interface PerfilAviso {
  user_id: string;
  rubro: RubroId;
  comunas: string[];
  telegram_chat_id: number | null;
}

/** Lo que el envío necesita de la base de datos (en producción, Supabase con service_role). */
export interface BaseAvisos {
  perfiles(): Promise<PerfilAviso[]>;
  avisosDe(userId: string, tipos: TipoAviso[]): Promise<{ clave: string; tipo: string }[]>;
  /** true si el aviso es nuevo (se insertó); false si ya existía. */
  registrarAviso(userId: string, clave: string, tipo: TipoAviso): Promise<boolean>;
  borrarAviso(userId: string, clave: string, tipo: TipoAviso): Promise<void>;
  documentosDe(userId: string): Promise<{ doc_id: string; vence: string | null }[]>;
}

export interface Dependencias {
  base: BaseAvisos;
  enviar: (chatId: number, texto: string) => Promise<{ ok: boolean; error?: string }>;
  analisisParaPerfil: (perfil: PerfilAviso) => Promise<Analisis[]>;
  catalogo: () => Promise<DocCatalogo[]>;
  appUrl: string;
  hoy?: Date;
}

/** Registra y envía. Devuelve true solo si el mensaje salió. */
async function avisarUnaVez(d: Dependencias, p: PerfilAviso, clave: string, tipo: TipoAviso, texto: string) {
  if (!(await d.base.registrarAviso(p.user_id, clave, tipo))) return false;
  const r = await d.enviar(p.telegram_chat_id!, texto);
  if (r.ok) return true;
  console.error(`[avisos] Telegram rechazó el aviso ${tipo} ${clave} a ${p.user_id}: ${r.error}`);
  await d.base.borrarAviso(p.user_id, clave, tipo).catch(() => undefined); // se reintenta la próxima vez
  return false;
}

/** Recorre los perfiles con Telegram; un error con uno no detiene a los demás. */
async function porCadaConectado(d: Dependencias, tarea: (p: PerfilAviso) => Promise<number>) {
  let enviados = 0;
  for (const p of await d.base.perfiles()) {
    if (!p.telegram_chat_id) continue;
    try {
      enviados += await tarea(p);
    } catch (e) {
      console.error(`[avisos] Falló el usuario ${p.user_id}:`, e);
    }
  }
  return enviados;
}

/** Con más compras nuevas que esto en una corrida, se manda un solo resumen en vez de un mensaje por compra. */
export const LIMITE_AVISOS_SUELTOS = 5;

/** Compras reales nuevas (cualquier etiqueta) → aviso el mismo día. Devuelve cuántos mensajes salieron. */
export async function enviarAvisosNuevas(d: Dependencias = dependenciasReales()): Promise<number> {
  return porCadaConectado(d, async (p) => {
    const ya = new Set((await d.base.avisosDe(p.user_id, ["nueva"])).map((a) => a.clave));
    const candidatas = comprasParaAvisar(await d.analisisParaPerfil(p), ya);
    if (candidatas.length <= LIMITE_AVISOS_SUELTOS) {
      let n = 0;
      for (const a of candidatas) {
        if (await avisarUnaVez(d, p, a.compra.codigo, "nueva", mensajeNuevaCompra(a, d.appUrl))) n++;
      }
      return n;
    }
    // Resumen: se registran todas antes de enviar; si Telegram falla, se borran todas para reintentar.
    const nuevas: Analisis[] = [];
    for (const a of candidatas) if (await d.base.registrarAviso(p.user_id, a.compra.codigo, "nueva")) nuevas.push(a);
    if (nuevas.length === 0) return 0;
    const texto =
      nuevas.length === 1 // otra corrida alcanzó a avisar el resto
        ? mensajeNuevaCompra(nuevas[0], d.appUrl)
        : mensajeResumen(nuevas.slice(0, LIMITE_AVISOS_SUELTOS), nuevas.length, d.appUrl);
    const r = await d.enviar(p.telegram_chat_id!, texto);
    if (r.ok) return 1;
    console.error(`[avisos] Telegram rechazó el resumen de ${nuevas.length} compras a ${p.user_id}: ${r.error}`);
    await Promise.all(nuevas.map((a) => d.base.borrarAviso(p.user_id, a.compra.codigo, "nueva").catch(() => undefined)));
    return 0;
  });
}

/** Recordatorio 2 días antes del cierre + avisos de documentos (30 días antes y vencido). */
export async function enviarRecordatoriosYDocumentos(d: Dependencias = dependenciasReales()): Promise<number> {
  const catalogo = await d.catalogo();
  return porCadaConectado(d, async (p) => {
    const ya = await d.base.avisosDe(p.user_id, ["nueva", "cierre", "doc_30", "doc_vencido"]);
    let n = 0;

    const avisadas = new Set(ya.filter((a) => a.tipo === "nueva").map((a) => a.clave));
    const recordadas = new Set(ya.filter((a) => a.tipo === "cierre").map((a) => a.clave));
    for (const a of comprasParaRecordar(await d.analisisParaPerfil(p), avisadas, recordadas)) {
      if (await avisarUnaVez(d, p, a.compra.codigo, "cierre", mensajeRecordatorio(a, d.appUrl))) n++;
    }

    // La clave incluye la fecha: si el usuario renueva el documento, la fecha nueva vuelve a avisar.
    const docs = combinarDocumentos(catalogo, await d.base.documentosDe(p.user_id), d.hoy);
    const claveDoc = (id: string, vence: string | null) => `${id}|${vence?.slice(0, 10) ?? ""}`;
    const porClave = new Map(docs.map((doc) => [claveDoc(doc.id, doc.vence), doc]));
    const yaDocs = new Set(ya.filter((a) => a.tipo === "doc_30" || a.tipo === "doc_vencido").map((a) => `${a.clave}:${a.tipo}`));
    const pendientes = documentosParaAvisar(
      docs.map((doc) => ({ id: claveDoc(doc.id, doc.vence), diasRestantes: doc.diasRestantes })),
      yaDocs,
    );
    for (const { id: clave, tipo } of pendientes) {
      const doc = porClave.get(clave)!;
      if (await avisarUnaVez(d, p, clave, tipo, mensajeDocumento(doc.nombre_corto, tipo, doc.diasRestantes ?? 0, d.appUrl))) n++;
    }
    return n;
  });
}

// ---------- piezas reales ----------

function baseSupabase(): BaseAvisos {
  const db = clienteAdmin();
  return {
    async perfiles() {
      const { data, error } = await db.from("perfiles").select("user_id, rubro, comunas, telegram_chat_id").not("telegram_chat_id", "is", null);
      if (error) throw error;
      return (data ?? []).map((p) => ({ ...p, telegram_chat_id: p.telegram_chat_id === null ? null : Number(p.telegram_chat_id) })) as PerfilAviso[];
    },
    async avisosDe(userId, tipos) {
      const { data, error } = await db.from("avisos").select("clave, tipo").eq("user_id", userId).in("tipo", tipos);
      if (error) throw error;
      return data ?? [];
    },
    async registrarAviso(userId, clave, tipo) {
      const { data, error } = await db
        .from("avisos")
        .upsert({ user_id: userId, clave, tipo }, { onConflict: "user_id,clave,tipo", ignoreDuplicates: true })
        .select("id");
      if (error) throw error;
      return (data?.length ?? 0) > 0;
    },
    async borrarAviso(userId, clave, tipo) {
      await db.from("avisos").delete().eq("user_id", userId).eq("clave", clave).eq("tipo", tipo);
    },
    async documentosDe(userId) {
      const { data, error } = await db.from("documentos").select("doc_id, vence").eq("user_id", userId);
      if (error) throw error;
      return data ?? [];
    },
  };
}

/** Compras reales ya revisadas del rubro, en las comunas del perfil, analizadas con la lista del rubro. */
export async function analisisParaPerfil(perfil: { rubro: RubroId; comunas: string[] }): Promise<Analisis[]> {
  const rubro = RUBROS[perfil.rubro];
  const [{ compras }, lista, refs] = await Promise.all([comprasRealesGuardadas(rubro), cargarListaPrecios(rubro), cargarPreciosReferencia(rubro)]);
  return compras.filter((c) => !c.comuna || perfil.comunas.includes(c.comuna)).map((c) => analizar(c, lista, refs));
}

function dependenciasReales(): Dependencias {
  return {
    base: baseSupabase(),
    enviar: enviarMensaje,
    analisisParaPerfil,
    catalogo: catalogoDocumentos,
    appUrl: process.env.APP_URL ?? "https://licita-simple.vercel.app",
  };
}

/** Registra una corrida del cron. La función devuelta la cierra con los números. Sin Supabase, no hace nada. */
export async function registrarCorrida(
  origen: "github" | "manual",
): Promise<(r: { revisadas?: number; pendientes?: number; avisos?: number; error?: string }) => Promise<void>> {
  const nada = async () => undefined;
  if (!supabaseConfigurado() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return nada;
  try {
    const db = clienteAdmin();
    const { data, error } = await db.from("corridas").insert({ origen }).select("id").single();
    if (error || !data) return nada;
    return async (r) => {
      await db
        .from("corridas")
        .update({ fin: new Date().toISOString(), revisadas: r.revisadas ?? null, pendientes: r.pendientes ?? null, avisos_enviados: r.avisos ?? null, error: r.error ?? null })
        .eq("id", data.id);
    };
  } catch {
    return nada;
  }
}
