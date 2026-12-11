import { describe, expect, it } from "vitest";
import {
  comprasParaAvisar,
  comprasParaRecordar,
  documentosParaAvisar,
  mensajeDocumento,
  mensajeNuevaCompra,
  mensajePrueba,
  mensajeRecordatorio,
  mensajeResumen,
} from "./avisos";
import { clpCorto } from "./formato";
import type { Analisis, Etiqueta } from "./tipos";

const URL = "https://licita-simple.vercel.app";

function analisisDePrueba(p: { codigo: string; etiqueta?: Etiqueta; diasAlCierre?: number; monto?: number | null; comuna?: string; porQue?: string }): Analisis {
  return {
    compra: {
      codigo: p.codigo,
      nombre: "Materiales de construcción",
      organismo: "Municipalidad de Ovalle",
      comuna: p.comuna ?? "Ovalle",
      region: "Coquimbo",
      tipo: "L1",
      montoEstimado: p.monto === undefined ? 1_600_000 : p.monto,
      fechaPublicacion: null,
      fechaCierre: "2026-12-15T15:00:00",
      items: [],
      frase: "200 sacos de cemento",
      fuente: "api",
    },
    lineas: [],
    cubiertos: 1,
    parecidos: 0,
    total: 1,
    cobertura: 1,
    miTotal: 1_500_000,
    miTotalComparable: 1_500_000,
    totalReferencia: null,
    lineasConReferencia: 0,
    diferenciaPct: null,
    diasAlCierre: p.diasAlCierre ?? 5,
    etiqueta: p.etiqueta ?? "muy_buena",
    criterios: [],
    porQue: p.porQue ?? "",
  };
}

const codigos = (a: Analisis[]) => a.map((x) => x.compra.codigo);

describe("comprasParaAvisar", () => {
  it("todas las abiertas que no se avisaron antes, sin importar la etiqueta, las más convenientes primero", () => {
    const lista = [
      analisisDePrueba({ codigo: "E", etiqueta: "con_calma" }),
      analisisDePrueba({ codigo: "B", etiqueta: "buena" }),
      analisisDePrueba({ codigo: "A" }),
      analisisDePrueba({ codigo: "C" }),
      analisisDePrueba({ codigo: "D", diasAlCierre: -1 }),
    ];
    expect(codigos(comprasParaAvisar(lista, new Set(["C"])))).toEqual(["A", "B", "E"]);
  });
});

describe("comprasParaRecordar", () => {
  it("solo las ya avisadas que cierran en 2 días y no se recordaron, sin importar la etiqueta actual", () => {
    const lista = [
      analisisDePrueba({ codigo: "A", etiqueta: "buena", diasAlCierre: 2 }),
      analisisDePrueba({ codigo: "B", diasAlCierre: 3 }),
      analisisDePrueba({ codigo: "C", diasAlCierre: 2 }),
      analisisDePrueba({ codigo: "D", etiqueta: "buena", diasAlCierre: 2 }),
    ];
    expect(codigos(comprasParaRecordar(lista, new Set(["A", "B", "C"]), new Set(["C"])))).toEqual(["A"]);
  });
  it("no recuerda las Con calma", () => {
    const lista = [analisisDePrueba({ codigo: "F", etiqueta: "con_calma", diasAlCierre: 2 })];
    expect(comprasParaRecordar(lista, new Set(["F"]), new Set())).toEqual([]);
  });
});

describe("documentosParaAvisar", () => {
  it("avisa el vencido y salta el ya avisado, el vigente y el sin fecha", () => {
    const docs = [
      { id: "tgr", diasRestantes: 9 },
      { id: "f30", diasRestantes: -6 },
      { id: "vig", diasRestantes: 142 },
      { id: "x", diasRestantes: null },
    ];
    expect(documentosParaAvisar(docs, new Set(["tgr:doc_30"]))).toEqual([{ id: "f30", tipo: "doc_vencido" }]);
  });
  it("avisa doc_30 entre 0 y 30 días", () => {
    expect(documentosParaAvisar([{ id: "a", diasRestantes: 30 }, { id: "b", diasRestantes: 0 }], new Set())).toEqual([
      { id: "a", tipo: "doc_30" },
      { id: "b", tipo: "doc_30" },
    ]);
  });
});

describe("mensajes", () => {
  it("nueva compra trae municipio, monto, días al cierre y enlace", () => {
    const m = mensajeNuevaCompra(analisisDePrueba({ codigo: "1234-56-L126", diasAlCierre: 5 }), URL);
    expect(m).toContain("Ovalle");
    expect(m).toContain(clpCorto(1_600_000));
    expect(m).toContain("Cierra en 5 días");
    expect(m).toContain(`${URL}/compra/1234-56-L126`);
  });
  it("nueva compra sin monto no se rompe", () => {
    const m = mensajeNuevaCompra(analisisDePrueba({ codigo: "X", monto: null, diasAlCierre: 1 }), URL);
    expect(m).toContain("Cierra en 1 día");
    expect(m).not.toContain("undefined");
    expect(m).not.toContain("null");
  });
  it("recordatorio dice que cierra en 2 días y trae el enlace", () => {
    const m = mensajeRecordatorio(analisisDePrueba({ codigo: "R1", diasAlCierre: 2 }), URL);
    expect(m.toLowerCase()).toContain("cierra en 2 días");
    expect(m).toContain(`${URL}/compra/R1`);
  });
  it("documento vencido dice que venció y enlaza a documentos", () => {
    const m = mensajeDocumento("certificado F30", "doc_vencido", -6, URL);
    expect(m).toContain("venció");
    expect(m).toContain(`${URL}/documentos`);
  });
  it("documento por vencer dice cuántos días quedan", () => {
    const m = mensajeDocumento("certificado F30", "doc_30", 25, URL);
    expect(m).toContain("25 días");
    expect(m).toContain(`${URL}/documentos`);
  });
  it("nueva compra trae el motivo de la etiqueta", () => {
    const m = mensajeNuevaCompra(analisisDePrueba({ codigo: "X", etiqueta: "con_calma", porQue: "Tienes pocos de los productos que piden." }), URL);
    expect(m).toContain("Tienes pocos de los productos que piden.");
    expect(m).toContain("Con calma");
  });
  it("nueva compra sin motivo no deja líneas vacías", () => {
    expect(mensajeNuevaCompra(analisisDePrueba({ codigo: "X" }), URL)).not.toContain("\n\n");
  });
  it("resumen trae el total, las 5 compras con enlace y cuántas faltan", () => {
    const top = ["P1", "P2", "P3", "P4", "P5"].map((codigo) => analisisDePrueba({ codigo }));
    const m = mensajeResumen(top, 8, URL);
    expect(m).toContain("8 compras nuevas");
    for (const c of top) expect(m).toContain(`${URL}/compra/${c.compra.codigo}`);
    expect(m.toLowerCase()).toContain("y 3 más");
    expect(m).toContain(`${URL}/hoy`);
  });
  it("prueba con compra real usa el formato del aviso", () => {
    const a = analisisDePrueba({ codigo: "R9", porQue: "Tienes lo que piden." });
    const m = mensajePrueba(a, URL);
    expect(m.startsWith("Mensaje de prueba")).toBe(true);
    expect(m).toContain(mensajeNuevaCompra(a, URL));
  });
  it("prueba sin compras abiertas lo explica", () => {
    const m = mensajePrueba(null, URL);
    expect(m.toLowerCase()).toContain("no hay compras");
    expect(m).not.toContain("undefined");
  });
});
