import { beforeEach, describe, expect, it, vi } from "vitest";

const falso = vi.hoisted(() => ({ __loaded: false, capture: vi.fn() }));
vi.mock("posthog-js", () => ({ default: falso }));

import { medir } from "./medir";

describe("medir", () => {
  beforeEach(() => {
    falso.capture.mockReset();
    falso.__loaded = false;
  });

  it("sin PostHog iniciado no lanza y no envía nada", () => {
    expect(() => medir("compra_abierta", { codigo: "X" })).not.toThrow();
    expect(falso.capture).not.toHaveBeenCalled();
  });

  it("con PostHog iniciado envía el evento con sus datos", () => {
    falso.__loaded = true;
    medir("cotizacion_descargada", { codigo: "X", total: 1000 });
    expect(falso.capture).toHaveBeenCalledWith("cotizacion_descargada", { codigo: "X", total: 1000 });
  });

  it("si PostHog falla, la app sigue", () => {
    falso.__loaded = true;
    falso.capture.mockImplementation(() => { throw new Error("red"); });
    expect(() => medir("busqueda_manual")).not.toThrow();
  });
});
