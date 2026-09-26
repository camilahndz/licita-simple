import { BrickWall, Cable, Droplets, Hammer, PaintRoller, PencilRuler, SprayCan, Store, TreePine, Wrench, type LucideIcon } from "lucide-react";
import { fotoDe, type ClaveFoto } from "@/lib/imagenes";
import type { Compra } from "@/lib/tipos";
import { cn } from "@/lib/utils";

// Íconos de categoría como en Ajustes de iOS: cuadrado redondeado de color con ícono blanco.
const ICONOS: Record<ClaveFoto, { Icono: LucideIcon; fondo: string; nombre: string }> = {
  pintura: { Icono: PaintRoller, fondo: "bg-[#ff9500]", nombre: "Pintura" },
  cemento: { Icono: BrickWall, fondo: "bg-[#8e8e93]", nombre: "Construcción" },
  madera: { Icono: TreePine, fondo: "bg-[#a2845e]", nombre: "Madera" },
  tubos: { Icono: Droplets, fondo: "bg-[#32ade6]", nombre: "Gasfitería" },
  electricidad: { Icono: Cable, fondo: "bg-[#e6a700]", nombre: "Electricidad" },
  herramientas: { Icono: Hammer, fondo: "bg-[#007aff]", nombre: "Herramientas" },
  fijaciones: { Icono: Wrench, fondo: "bg-[#5856d6]", nombre: "Fijaciones" },
  ferreteria: { Icono: Store, fondo: "bg-[#34c759]", nombre: "Ferretería" },
  oficina: { Icono: PencilRuler, fondo: "bg-[#5e5ce6]", nombre: "Librería y oficina" },
  aseo: { Icono: SprayCan, fondo: "bg-[#30b0c7]", nombre: "Aseo" },
};

export function categoriaDe(compra: Compra) {
  return ICONOS[fotoDe(compra).clave];
}

export function IconoCategoria({ compra, className }: { compra: Compra; className?: string }) {
  const { Icono, fondo, nombre } = categoriaDe(compra);
  return (
    <span role="img" aria-label={nombre} className={cn("grid size-10 shrink-0 place-items-center rounded-[11px] text-white", fondo, className)}>
      <Icono className="size-[22px]" strokeWidth={2} aria-hidden />
    </span>
  );
}
