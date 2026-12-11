import { afterEach, describe, expect, it, vi } from "vitest";
import { codigoDeStart, enviarMensaje } from "./telegram";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("codigoDeStart", () => {
  it("saca el código de /start", () => expect(codigoDeStart("/start abc123")).toBe("abc123"));
  it("ignora cualquier otro texto", () => expect(codigoDeStart("hola")).toBeNull());
  it("sin código devuelve null", () => expect(codigoDeStart("/start")).toBeNull());
  it("tolera espacios de más", () => expect(codigoDeStart("  /start   xyz789  ")).toBe("xyz789"));
});

describe("enviarMensaje", () => {
  it("devuelve el error de Telegram sin lanzar", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ok: false, description: "Forbidden: bot was blocked by the user" }), { status: 403 })),
    );
    await expect(enviarMensaje(42, "hola")).resolves.toEqual({ ok: false, error: "Forbidden: bot was blocked by the user" });
  });
  it("si la red falla tampoco lanza", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("sin red"); }));
    const r = await enviarMensaje(42, "hola");
    expect(r.ok).toBe(false);
  });
  it("manda chat_id, texto y sin vista previa", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    const f = vi.fn(async () => new Response(JSON.stringify({ ok: true, result: {} })));
    vi.stubGlobal("fetch", f);
    await expect(enviarMensaje(42, "hola")).resolves.toEqual({ ok: true });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    expect(JSON.parse(init.body as string)).toEqual({ chat_id: 42, text: "hola", disable_web_page_preview: true });
  });
  it("sin token no intenta enviar", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect((await enviarMensaje(42, "hola")).ok).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
});
