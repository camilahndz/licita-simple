import { BellRing, CheckCircle2, ChevronRight, LogOut, Send } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Comunas, IconoPlanilla, SubirLista } from "@/components/ajustes-negocio";
import { PruebaTelegram } from "@/components/avisos-telegram";
import { Foto } from "@/components/foto";
import { DatoEjemplo } from "@/components/marcas";
import { MedirAlVer } from "@/components/medir-al-ver";
import { SelectorVista } from "@/components/selector-vista";
import { TituloGrande } from "@/components/titulo-grande";
import { vistaGuardada } from "@/lib/compras";
import { cargarListaPrecios } from "@/lib/datos";
import { iniciales } from "@/lib/formato";
import { FOTOS } from "@/lib/imagenes";
import { perfilActual } from "@/lib/perfil";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteServidor, usuarioActual } from "@/lib/supabase/servidor";

/** Estado de Telegram: sin cuenta (demo), conectado o por conectar. */
async function estadoTelegram(): Promise<"demo" | "conectado" | "por_conectar"> {
  const usuario = await usuarioActual();
  if (!usuario) return "demo";
  const { data } = await (await clienteServidor()).from("perfiles").select("telegram_chat_id").eq("user_id", usuario.id).maybeSingle();
  return data?.telegram_chat_id ? "conectado" : "por_conectar";
}

export const metadata = { title: "Mi negocio · Licita Simple" };

const FOTO_RUBRO = { ferreteria: FOTOS.ferreteria, libreria: FOTOS.oficina, aseo: FOTOS.aseo } as const;

export default async function MiNegocio() {
  await connection();
  const perfil = await perfilActual();
  const [lista, vista, telegram] = await Promise.all([cargarListaPrecios(perfil.datosRubro), vistaGuardada(), estadoTelegram()]);
  const foto = FOTO_RUBRO[perfil.rubro];
  const archivo = perfil.datosRubro.archivos.lista.split("/").pop();

  return (
    <main>
      <TituloGrande titulo="Mi negocio" />
      <div className="mt-5 space-y-7 px-4 lg:mt-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0">
        <div className="space-y-7">
          <section className="overflow-hidden rounded-card bg-card shadow-[var(--card-shadow)]">
            <div className="relative h-36">
              <Foto src={foto.src} alt={foto.alt} className="absolute inset-0 size-full" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.6),transparent_70%)]" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#b3380a] text-headline font-bold text-white ring-2 ring-white/80">
                  {iniciales(perfil.negocio)}
                </span>
                <div className="min-w-0 text-white">
                  <p className="truncate text-title-3 font-bold">{perfil.negocio}</p>
                  <p className="text-subhead text-white/85">{perfil.datosRubro.nombre}</p>
                </div>
              </div>
            </div>
            <Link href="/empezar" className="flex min-h-12 items-center justify-between px-4 text-body text-tint hover:bg-fill/60">
              Cambiar rubro o nombre
              <ChevronRight className="size-5 text-label-3" aria-hidden />
            </Link>
          </section>

          {supabaseConfigurado() && (
            <section aria-labelledby="avisos">
              <h2 id="avisos" className="mb-2 px-1 text-title-3 font-semibold">
                Avisos al celular
              </h2>
              <div className="group-list">
                {telegram === "conectado" ? (
                  <>
                    <div className="flex items-start gap-3.5 px-4 py-4">
                      <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-ok" aria-hidden />
                      <div>
                        <p className="text-headline font-semibold">Telegram conectado</p>
                        <p className="text-subhead text-label-2">
                          Te avisamos el mismo día de cada compra Muy buena, 2 días antes de que cierre y 30 días antes de que venza un documento.
                        </p>
                      </div>
                    </div>
                    <PruebaTelegram />
                    <MedirAlVer evento="telegram_conectado" unaVez />
                  </>
                ) : (
                  <div className="flex items-start gap-3.5 px-4 py-4">
                    <BellRing className="mt-0.5 size-6 shrink-0 text-tint" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-headline font-semibold">Recibe avisos en Telegram</p>
                      <p className="text-subhead text-label-2">
                        Te mandamos un mensaje cuando aparece una compra que te conviene, para que no se te pase.
                      </p>
                      {telegram === "por_conectar" ? (
                        <a
                          href="/api/telegram/conectar"
                          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-tint px-5 text-headline font-semibold text-white hover:opacity-90"
                        >
                          <Send className="size-4" aria-hidden />
                          Conectar Telegram
                        </a>
                      ) : (
                        <a href="/entrar" className="mt-2 inline-flex min-h-11 items-center text-body font-medium text-tint">
                          Entra con tu correo para activarlos
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          <section aria-labelledby="lista">
            <h2 id="lista" className="mb-2 px-1 text-title-3 font-semibold">
              Lista de precios
            </h2>
            <div className="group-list">
              <div className="flex items-center gap-3.5 px-4 py-4">
                <IconoPlanilla />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-headline font-semibold">{archivo}</p>
                  <p className="text-subhead text-label-2 num">{lista.length} productos</p>
                  <DatoEjemplo className="mt-1.5" />
                </div>
              </div>
              <SubirLista />
            </div>
          </section>

          <section aria-labelledby="modo" className="lg:hidden">
            <h2 id="modo" className="mb-3 px-1 text-title-3 font-semibold">
              Qué muestra la app
            </h2>
            <SelectorVista activa={vista} volver="/mi-negocio" />
          </section>

          <a
            href="/api/sesion?accion=salir"
            className="flex min-h-12 items-center justify-center gap-2 rounded-group bg-card text-body font-medium text-bad-ink lg:hidden"
          >
            <LogOut className="size-4" aria-hidden />
            {telegram === "demo" ? "Salir de la demo" : "Cerrar sesión"}
          </a>
        </div>

        <section aria-labelledby="comunas">
          <h2 id="comunas" className="px-1 text-title-3 font-semibold">
            Comunas a las que despacho
          </h2>
          <p className="mb-3 mt-0.5 px-1 text-callout text-label-2">Solo verás compras de estas comunas.</p>
          <Comunas iniciales={perfil.comunas} perfil={{ negocio: perfil.negocio, rubro: perfil.rubro }} />
        </section>
      </div>
    </main>
  );
}
