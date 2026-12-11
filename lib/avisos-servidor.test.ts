import { describe, expect, it } from "vitest";
import { enviarAvisosNuevas, enviarRecordatoriosYDocumentos, type BaseAvisos, type Dependencias, type PerfilAviso } from "./avisos-servidor";
import type { DocCatalogo } from "./datos";
import type { Analisis, Etiqueta } from "./tipos";

// ---------- piezas falsas ----------

/** Imita las tablas de Supabase, con la restricción única (user_id, clave, tipo) de "avisos". */
function baseFalsa(perfiles: PerfilAviso[], documentos: Record<string, { doc_id: string; vence: string | null }[]> = {}) {
  const avisos = new Set<string>();
  const base: BaseAvisos = {
    perfiles: async () => perfiles,
    avisosDe: async (userId, tipos) =>
      [...avisos]
        .map((k) => k.split("§"))
        .filter(([u, , t]) => u === userId && tipos.includes(t as never))
        .map(([, clave, tipo]) => ({ clave, tipo })),
    registrarAviso: async (userId, clave, tipo) => {
      const k = `${userId}§${clave}§${tipo}`;
      if (avisos.has(k)) return false;
      avisos.add(k);
      return true;
    },
    borrarAviso: async (userId, clave, tipo) => {
      avisos.delete(`${userId}§${clave}§${tipo}`);
    },
    documentosDe: async (userId) => documentos[userId] ?? [],
  };
  return { base, avisos };
}

function analisis(codigo: string, etiqueta: Etiqueta = "muy_buena", diasAlCierre = 5): Analisis {
  return {
    compra: {
      codigo, nombre: "Pinturas", organismo: "Municipalidad de Ovalle", comuna: "Ovalle", region: "Coquimbo", tipo: "L1",
      montoEstimado: 900_000, fechaPublicacion: null, fechaCierre: "2026-12-20T15:00:00", items: [], frase: null, fuente: "api",
    },
    lineas: [], cubiertos: 1, parecidos: 0, total: 1, cobertura: 1, miTotal: 1, miTotalComparable: 1, totalReferencia: null,
    lineasConReferencia: 0, diferenciaPct: null, diasAlCierre, etiqueta, criterios: [], porQue: "",
  };
}

const catalogo: DocCatalogo[] = [
  { id: "tgr", nombre: "Deuda fiscal", nombre_corto: "certificado de deuda fiscal", para_que_sirve: "", donde_se_renueva: "" },
  { id: "f30", nombre: "F30", nombre_corto: "certificado F30", para_que_sirve: "", donde_se_renueva: "" },
];

function deps(base: BaseAvisos, compras: Analisis[], falla: Set<number> = new Set()) {
  const enviados: { chatId: number; texto: string }[] = [];
  const d: Dependencias = {
    base,
    enviar: async (chatId, texto) => {
      if (falla.has(chatId)) return { ok: false, error: "Forbidden: bot was blocked by the user" };
      enviados.push({ chatId, texto });
      return { ok: true };
    },
    analisisParaPerfil: async () => compras,
    catalogo: async () => catalogo,
    appUrl: "https://licita-simple.vercel.app",
    hoy: new Date("2026-12-10T15:00:00Z"),
  };
  return { d, enviados };
}

const ana: PerfilAviso = { user_id: "ana", rubro: "ferreteria", comunas: ["Ovalle"], telegram_chat_id: 1 };
const beto: PerfilAviso = { user_id: "beto", rubro: "ferreteria", comunas: ["Ovalle"], telegram_chat_id: 2 };
const sinTelegram: PerfilAviso = { user_id: "carla", rubro: "ferreteria", comunas: ["Ovalle"], telegram_chat_id: null };

// ---------- pruebas ----------

describe("enviarAvisosNuevas", () => {
  it("avisa una vez a cada conectado y no repite en la corrida siguiente", async () => {
    const { base } = baseFalsa([ana, beto]);
    const { d, enviados } = deps(base, [analisis("A"), analisis("B", "buena")]);
    expect(await enviarAvisosNuevas(d)).toBe(4);
    expect(enviados.map((e) => e.chatId).sort()).toEqual([1, 1, 2, 2]);
    expect(enviados[0].texto).toContain("/compra/A");
    expect(enviados[1].texto).toContain("/compra/B");
    expect(await enviarAvisosNuevas(d)).toBe(0);
  });

  it("con 6 compras nuevas manda un solo resumen y no las repite", async () => {
    const { base } = baseFalsa([ana]);
    const compras = ["1", "2", "3", "4", "5", "6"].map((c) => analisis(c, "con_calma"));
    const { d, enviados } = deps(base, compras);
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados[0].texto).toContain("6 compras nuevas");
    expect(await enviarAvisosNuevas(d)).toBe(0);
  });

  it("si el resumen falla, se reintenta completo en la corrida siguiente", async () => {
    const { base, avisos } = baseFalsa([ana]);
    const falla = new Set([1]);
    const compras = ["1", "2", "3", "4", "5", "6"].map((c) => analisis(c));
    const { d, enviados } = deps(base, compras, falla);
    expect(await enviarAvisosNuevas(d)).toBe(0);
    expect(avisos.size).toBe(0);
    falla.clear();
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados[0].texto).toContain("6 compras nuevas");
  });

  it("el resumen cuenta solo las compras nuevas", async () => {
    const { base } = baseFalsa([ana]);
    for (const c of ["v1", "v2", "v3"]) await base.registrarAviso("ana", c, "nueva");
    const compras = ["v1", "v2", "v3", "1", "2", "3", "4", "5", "6"].map((c) => analisis(c));
    const { d, enviados } = deps(base, compras);
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados[0].texto).toContain("6 compras nuevas");
    expect(enviados[0].texto).not.toContain("/compra/v1");
  });

  it("si Telegram falla con uno, el otro igual recibe y el fallido se reintenta después", async () => {
    const { base } = baseFalsa([ana, beto]);
    const falla = new Set([1]);
    const { d, enviados } = deps(base, [analisis("A")], falla);
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados.map((e) => e.chatId)).toEqual([2]);
    falla.clear(); // Ana desbloqueó al bot
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados.map((e) => e.chatId)).toEqual([2, 1]);
  });

  it("un perfil sin Telegram no recibe nada", async () => {
    const { base } = baseFalsa([sinTelegram]);
    const { d, enviados } = deps(base, [analisis("A")]);
    expect(await enviarAvisosNuevas(d)).toBe(0);
    expect(enviados).toEqual([]);
  });

  it("un error con un usuario no detiene a los demás", async () => {
    const { base } = baseFalsa([ana, beto]);
    const { d, enviados } = deps(base, [analisis("A")]);
    d.analisisParaPerfil = async (p) => {
      if (p.user_id === "ana") throw new Error("se cayó");
      return [analisis("A")];
    };
    expect(await enviarAvisosNuevas(d)).toBe(1);
    expect(enviados.map((e) => e.chatId)).toEqual([2]);
  });
});

describe("enviarRecordatoriosYDocumentos", () => {
  it("recuerda 2 días antes una compra ya avisada, aunque ahora no sea Muy buena (la regla pide 3 días)", async () => {
    const { base } = baseFalsa([ana]);
    const compras = [analisis("X-1", "muy_buena", 5)];
    const { d, enviados } = deps(base, compras);
    expect(await enviarAvisosNuevas(d)).toBe(1);
    // Tres días después, analizar() la marca "buena" porque quedan menos de 3 días.
    compras[0] = analisis("X-1", "buena", 2);
    compras.push(analisis("Y-2", "buena", 2)); // nunca se avisó: no se recuerda
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(1);
    expect(enviados.at(-1)?.texto).toContain("X-1");
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(0);
  });

  it("avisa el documento a 30 días y el vencido una vez, y no repite", async () => {
    const { base } = baseFalsa([ana], {
      ana: [
        { doc_id: "tgr", vence: "2027-01-09" }, // 30 días
        { doc_id: "f30", vence: "2026-12-04" }, // venció hace 6
      ],
    });
    const { d, enviados } = deps(base, []);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(2);
    expect(enviados.some((e) => e.texto.includes("certificado F30") && e.texto.includes("venció"))).toBe(true);
    expect(enviados.some((e) => e.texto.includes("deuda fiscal") && e.texto.includes("30 días"))).toBe(true);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(0);
  });

  it("si el usuario renueva el documento (fecha nueva), se vuelve a avisar cuando corresponda", async () => {
    const docs = { ana: [{ doc_id: "f30", vence: "2026-12-04" as string | null }] };
    const { base } = baseFalsa([ana], docs);
    const { d } = deps(base, []);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(1);
    docs.ana[0].vence = "2026-12-25"; // renovó, ahora vence en 15 días
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(1);
  });

  it("recuerda las avisadas que cierran en 2 días, una sola vez", async () => {
    const { base } = baseFalsa([ana]);
    await base.registrarAviso("ana", "R", "nueva");
    await base.registrarAviso("ana", "S", "nueva");
    const { d, enviados } = deps(base, [analisis("R", "buena", 2), analisis("S", "muy_buena", 3)]);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(1);
    expect(enviados[0].texto.toLowerCase()).toContain("cierra en 2 días");
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(0);
  });

  it("no recuerda una compra Con calma aunque se haya avisado", async () => {
    const { base } = baseFalsa([ana]);
    await base.registrarAviso("ana", "K", "nueva");
    const { d } = deps(base, [analisis("K", "con_calma", 2)]);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(0);
  });

  it("documento sin fecha no genera aviso", async () => {
    const { base } = baseFalsa([ana], { ana: [{ doc_id: "f30", vence: null }] });
    const { d } = deps(base, []);
    expect(await enviarRecordatoriosYDocumentos(d)).toBe(0);
  });
});
