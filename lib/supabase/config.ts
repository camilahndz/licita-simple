// ¿Hay Supabase? Sin estas dos variables la app funciona en modo demo, como antes.
export function supabaseConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
