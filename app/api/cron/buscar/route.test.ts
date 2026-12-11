import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cerrar = vi.fn(async () => undefined);
const enviarAvisosNuevas = vi.fn(async () => 3);
const buscar = vi.fn();

vi.mock("@/lib/avisos-servidor", () => ({ registrarCorrida: vi.fn(async () => cerrar), enviarAvisosNuevas }));
vi.mock("@/lib/supabase/config", () => ({ supabaseConfigurado: () => true }));
vi.mock("@/lib/mercadopublico", () => {
  class ErrorMercadoPublico extends Error {}
  return { buscarComprasCoquimbo: buscar, ErrorMercadoPublico, hayTicket: () => true };
});

const { GET } = await import("./route");
const { ErrorMercadoPublico } = await import("@/lib/mercadopublico");
const pedir = (auth = "Bearer s3cr3t") => new Request("http://x/api/cron/buscar?tanda=1&origen=github", { headers: { authorization: auth } });

beforeEach(() => vi.stubEnv("CRON_SECRET", "s3cr3t"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("/api/cron/buscar", () => {
  it("sin el secreto responde 401 y no busca", async () => {
    const r = await GET(pedir("Bearer otro"));
    expect(r.status).toBe(401);
    expect(buscar).not.toHaveBeenCalled();
  });

  it("si Mercado Público falla, registra el error y no envía avisos", async () => {
    buscar.mockRejectedValueOnce(new ErrorMercadoPublico("Mercado Público no responde"));
    const r = await GET(pedir());
    expect(r.status).toBe(502);
    expect(enviarAvisosNuevas).not.toHaveBeenCalled();
    expect(cerrar).toHaveBeenCalledWith({ error: "Mercado Público no responde" });
  });

  it("si la búsqueda sale bien, envía avisos y cierra la corrida con los números", async () => {
    buscar.mockResolvedValueOnce({ detallesRevisados: 40, activasEnMunicipios: 50, pendientes: 10 });
    const r = await GET(pedir());
    expect(r.status).toBe(200);
    expect(enviarAvisosNuevas).toHaveBeenCalledOnce();
    expect(cerrar).toHaveBeenCalledWith({ revisadas: 40, pendientes: 10, avisos: 3, error: undefined });
  });
});
