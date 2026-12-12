import { ArrowRight, ChevronLeft } from "lucide-react";
import Image from "next/image";
import fotoMunicipio from "@/public/portada/municipio.jpg";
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
      {/* Panel de marca: solo en computador, con la misma foto de la portada */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={fotoMunicipio} alt="" fill priority sizes="55vw" className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(5_22_50/0.85),rgb(5_22_50/0.35))]" />
        <p className="absolute left-12 top-12 flex items-center gap-2.5 text-headline font-semibold text-white">
          <span className="grid size-8 place-items-center rounded-lg bg-white text-[12px] font-bold text-[#0B1B2B]" aria-hidden>
            LS
          </span>
          Licita Simple
        </p>
        <p className="absolute bottom-12 left-12 max-w-[18ch] text-[2.75rem] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
          Encuentra compras de municipalidades y arma tu cotización en minutos.
        </p>
      </div>

      <div className="flex flex-col px-6 py-[calc(var(--safe-top)+20px)] lg:px-16">
        <Link href="/" className="-ml-2 flex min-h-11 w-fit items-center text-subhead text-label-2 hover:text-label">
          <ChevronLeft className="size-5" strokeWidth={2.2} aria-hidden />
          Volver al inicio
        </Link>

        <div className="entrada mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className="text-large-title font-semibold tracking-[-0.02em]">Inicia sesión o crea tu cuenta</h1>
          <p className="mt-2 text-body text-label-2">Escribe tu correo y te mandamos un enlace para entrar. Si es tu primera vez, la cuenta se crea sola.</p>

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
              className="group mt-10 flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-tint text-headline font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.98]"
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
