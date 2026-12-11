import { afterEach, describe, expect, it, vi } from "vitest";
import { supabaseConfigurado } from "./config";

afterEach(() => vi.unstubAllEnvs());

describe("supabaseConfigurado", () => {
  it("es falso sin variables (modo demo)", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(supabaseConfigurado()).toBe(false);
  });
  it("es falso si falta una de las dos", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(supabaseConfigurado()).toBe(false);
  });
  it("es verdadero con ambas variables", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "clave-publica");
    expect(supabaseConfigurado()).toBe(true);
  });
});
