import { ArrowRight, ChevronLeft, Radar } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EntrarCorreo } from "@/components/entrar-correo";
import { perfilGuardado } from "@/lib/perfil";
import { usuarioActual } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";

export const metadata = { title: "Entrar · Licita Simple" };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  // Solo quien ya entró con su correo se salta esta página; quien está en "Probar sin cuenta" puede crear su cuenta.
  if (await usuarioActual()) redirect((await perfilGuardado()) ? "/hoy" : "/empezar");
  const { error } = await searchParams;
  const conCorreo = supabaseConfigurado();

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Panel de marca: solo en computador */}
      <div className="relative hidden overflow-hidden bg-tint lg:block">
        <p className="absolute left-12 top-12 flex items-center gap-2.5 text-headline font-bold text-white">
          <span className="grid size-9 place-items-center rounded-[10px] bg-white text-tint">
            <Radar className="size-5" strokeWidth={2.4} aria-hidden />
          </span>
          Licita Simple
        </p>
        <p className="absolute bottom-12 left-12 max-w-[16ch] text-[3rem] font-semibold leading-[1.05] tracking-[-0.02em] text-white">
          Busca compras municipales y arma tu cotización.
        </p>
      </div>

      <div className="flex flex-col px-6 py-[calc(var(--safe-top)+20px)] lg:px-16">
        <Link href="/" className="-ml-2 flex min-h-11 w-fit items-center text-body text-tint hover:opacity-80">
          <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden />
          Inicio
        </Link>

        <div className="entrada mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <span className="grid size-14 place-items-center rounded-[16px] bg-tint text-white shadow-[0_10px_24px_-10px_var(--tint)]">
            <Radar className="size-8" strokeWidth={2.2} aria-hidden />
          </span>
          <h1 className="mt-6 text-large-title font-bold">Entra a Licita Simple</h1>
          <p className="mt-2 text-body text-label-2">Mira las compras de hoy de tu rubro y arma tu primera cotización.</p>

          {error === "enlace" && (
            <p className="mt-6 rounded-2xl bg-bad-soft px-4 py-3 text-subhead text-bad-ink" role="alert">
              El enlace ya no sirve (vence a la hora o ya se usó). Pide uno nuevo.
            </p>
          )}

          {conCorreo && <EntrarCorreo />}

          {conCorreo ? (
            <p className="mt-5 text-subhead text-label-2">
              Guardamos tu negocio y tus documentos, y te avisamos por Telegram cuando aparece una compra de tu rubro.
            </p>
          ) : (
            // Sin Supabase no hay cuentas: la única forma de entrar es la demo.
            <a
              href="/api/sesion?accion=entrar"
              className="group mt-10 flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-tint text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98]"
            >
              Entrar
              <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
