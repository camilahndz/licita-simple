import Link from "next/link";
import { cn } from "@/lib/utils";

/** Control segmentado de iOS hecho con enlaces (funciona sin JavaScript). */
export function Segmentado({ opciones, activa }: { opciones: { valor: string; texto: string; href: string }[]; activa: string }) {
  return (
    <div role="tablist" className="grid auto-cols-fr grid-flow-col rounded-[12px] bg-fill-strong/80 p-[3px]">
      {opciones.map((o) => {
        const on = o.valor === activa;
        return (
          <Link
            key={o.valor}
            href={o.href}
            role="tab"
            aria-selected={on}
            replace
            scroll={false}
            className={cn(
              "flex min-h-10 items-center justify-center rounded-[9px] text-subhead font-semibold transition-all duration-200",
              on ? "bg-card text-label shadow-[0_3px_8px_rgb(0_0_0/0.12),0_1px_1px_rgb(0_0_0/0.04)]" : "text-label-2",
            )}
          >
            {o.texto}
          </Link>
        );
      })}
    </div>
  );
}
