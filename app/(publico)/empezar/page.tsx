import { redirect } from "next/navigation";
import { Onboarding } from "@/components/onboarding";
import { haySesion, perfilGuardado } from "@/lib/perfil";
import { LISTA_RUBROS, RUBROS } from "@/lib/rubros";
import { cargarListaPrecios } from "@/lib/datos";

export const metadata = { title: "Empezar · Licita Simple" };

export default async function Empezar() {
  if (!(await haySesion())) redirect("/entrar");
  const perfil = await perfilGuardado();
  // Cuántos productos trae la lista de ejemplo de cada rubro (para el paso 3).
  const productos = Object.fromEntries(
    await Promise.all(LISTA_RUBROS.map(async (r) => [r.id, (await cargarListaPrecios(RUBROS[r.id])).length] as const)),
  );
  return (
    <Onboarding
      rubros={LISTA_RUBROS.map(({ id, nombre, descripcion, ejemplo }) => ({ id, nombre, descripcion, ejemplo: ejemplo.negocio }))}
      productos={productos}
      inicial={perfil}
    />
  );
}
