import { describe, expect, it } from "vitest";
import {
  comprasParaAvisar,
  comprasParaRecordar,
  documentosParaAvisar,
  mensajeDocumento,
  mensajeNuevaCompra,
  mensajeRecordatorio,
} from "./avisos";
import { clpCorto } from "./formato";
import type { Analisis, Etiqueta } from "./tipos";

const URL = "https://licita-simple.vercel.app";

function analisisDePrueba(p: { codigo: string; etiqueta?: Etiqueta; diasAlCierre?: number; monto?: number | null; comuna?: string }): Analisis {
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
    porQue: "",
  };
}

const codigos = (a: Analisis[]) => a.map((x) => x.compra.codigo);

describe("comprasParaAvisar", () => {
  it("solo las Muy buena abiertas que no se avisaron antes", () => {
    const lista = [
      analisisDePrueba({ codigo: "A" }),
      analisisDePrueba({ codigo: "B", etiqueta: "buena" }),
      analisisDePrueba({ codigo: "C" }),
      analisisDePrueba({ codigo: "D", diasAlCierre: -1 }),
    ];
    expect(codigos(comprasParaAvisar(lista, new Set(["C"])))).toEqual(["A"]);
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
});
