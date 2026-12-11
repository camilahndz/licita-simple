import { describe, expect, it } from "vitest";
import { combinarDocumentos, type DocCatalogo } from "./datos";

const catalogo: DocCatalogo[] = [
  { id: "vigencia", nombre: "Vigencia", nombre_corto: "vigencia", para_que_sirve: "", donde_se_renueva: "" },
  { id: "f30", nombre: "F30", nombre_corto: "certificado F30", para_que_sirve: "", donde_se_renueva: "" },
  { id: "dj", nombre: "Declaración", nombre_corto: "declaración jurada", para_que_sirve: "", donde_se_renueva: "" },
];
// 10 de diciembre de 2026 al mediodía en Chile
const hoy = new Date("2026-12-10T15:00:00Z");

describe("combinarDocumentos", () => {
  const docs = combinarDocumentos(
    catalogo,
    [
      { doc_id: "vigencia", vence: "2027-05-01" },
      { doc_id: "f30", vence: "2026-12-09" },
    ],
    hoy,
  );
  const por = (id: string) => docs.find((d) => d.id === id)!;

  it("mantiene todos los documentos del catálogo, en su orden", () => {
    expect(docs.map((d) => d.id)).toEqual(["vigencia", "f30", "dj"]);
  });
  it("el que no tiene fecha sale sin_fecha con diasRestantes null", () => {
    expect(por("dj")).toMatchObject({ estado: "sin_fecha", diasRestantes: null, vence: null });
  });
  it("el que venció ayer sale vencido con -1 día", () => {
    expect(por("f30")).toMatchObject({ estado: "vencido", diasRestantes: -1 });
  });
  it("el lejano sale vigente", () => {
    expect(por("vigencia").estado).toBe("vigente");
  });
  it("una fecha vacía cuenta como sin fecha", () => {
    const [d] = combinarDocumentos([catalogo[0]], [{ doc_id: "vigencia", vence: null }], hoy);
    expect(d.estado).toBe("sin_fecha");
  });
});

import { leerFechaDocumento } from "./datos";

describe("leerFechaDocumento", () => {
  const ids = ["f30", "tgr"];
  it("acepta un documento del catálogo con fecha YYYY-MM-DD", () =>
    expect(leerFechaDocumento({ doc_id: "f30", vence: "2027-01-31" }, ids)).toEqual({ doc_id: "f30", vence: "2027-01-31" }));
  it("acepta borrar la fecha con null", () =>
    expect(leerFechaDocumento({ doc_id: "tgr", vence: null }, ids)).toEqual({ doc_id: "tgr", vence: null }));
  it("rechaza un documento que no existe", () => expect(leerFechaDocumento({ doc_id: "otro", vence: "2027-01-31" }, ids)).toBeNull());
  it("rechaza una fecha mal escrita", () => expect(leerFechaDocumento({ doc_id: "f30", vence: "31-01-2027" }, ids)).toBeNull());
  it("rechaza una fecha imposible", () => expect(leerFechaDocumento({ doc_id: "f30", vence: "2027-02-31" }, ids)).toBeNull());
  it("rechaza un año a medio escribir (0002, 0202)", () => {
    expect(leerFechaDocumento({ doc_id: "f30", vence: "0002-12-10" }, ids)).toBeNull();
    expect(leerFechaDocumento({ doc_id: "f30", vence: "0202-12-10" }, ids)).toBeNull();
  });
  it("rechaza un cuerpo vacío", () => expect(leerFechaDocumento(null, ids)).toBeNull());
});
