import { describe, expect, it } from "vitest";
import { cotizacionBloqueada, estadoDocumento } from "./estado-documento";

describe("estadoDocumento", () => {
  it("sin fecha cargada queda gris", () => expect(estadoDocumento(null)).toBe("sin_fecha"));
  it("ayer ya venció", () => expect(estadoDocumento(-1)).toBe("vencido"));
  it("hoy todavía sirve, pero está por vencer", () => expect(estadoDocumento(0)).toBe("por_vencer"));
  it("a 30 días está por vencer", () => expect(estadoDocumento(30)).toBe("por_vencer"));
  it("a 31 días está vigente", () => expect(estadoDocumento(31)).toBe("vigente"));
});

describe("cotizacionBloqueada", () => {
  it("bloquea si algún documento venció", () =>
    expect(cotizacionBloqueada([{ diasRestantes: 10 }, { diasRestantes: -6 }])).toBe(true));
  it("un documento sin fecha no bloquea", () =>
    expect(cotizacionBloqueada([{ diasRestantes: null }, { diasRestantes: 50 }])).toBe(false));
});
