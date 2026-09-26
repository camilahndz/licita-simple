import { redirect } from "next/navigation";
import { BarraLateral } from "@/components/barra-lateral";
import { TabBar } from "@/components/tab-bar";
import { vistaGuardada } from "@/lib/compras";
import { cargarDocumentos, resumenHabilidad } from "@/lib/datos";
import { haySesion, perfilGuardado } from "@/lib/perfil";

// Todo lo que está dentro de la app: pide haber entrado a la demo y haber elegido rubro.
export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  if (!(await haySesion())) redirect("/entrar");
  const perfil = await perfilGuardado();
  if (!perfil) redirect("/empezar");

  const [vista, docs] = await Promise.all([vistaGuardada(), cargarDocumentos()]);
  return (
    <>
      <div className="lg:flex">
        <BarraLateral vista={vista} habil={resumenHabilidad(docs.documentos).habil} negocio={perfil.negocio} />
        <div className="mx-auto min-h-dvh w-full max-w-[560px] pb-[calc(var(--safe-bottom)+104px)] lg:max-w-[1180px] lg:px-6 lg:pb-16">
          {children}
        </div>
      </div>
      <TabBar />
    </>
  );
}
