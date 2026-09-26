import { cn } from "@/lib/utils";

type Vista = "ejemplo" | "vivo";

/**
 * Control segmentado "Ejemplo / En vivo". Cada opción es un formulario (POST),
 * no un enlace: así Next.js nunca lo precarga y el modo solo cambia al tocarlo.
 */
export function SelectorVista({ activa, volver, compacto = false }: { activa: Vista; volver: string; compacto?: boolean }) {
  return (
    <div role="tablist" className={cn("grid grid-cols-2 bg-[rgb(120_120_128/0.14)] p-[3px]", compacto ? "rounded-full" : "rounded-[12px]")}>
      {(["ejemplo", "vivo"] as const).map((v) => {
        const on = v === activa;
        return (
          <form key={v} action="/api/vista" method="post" className="contents">
            <input type="hidden" name="ver" value={v} />
            <input type="hidden" name="volver" value={volver} />
            <button
              type="submit"
              role="tab"
              aria-selected={on}
              className={cn(
                "flex items-center justify-center font-semibold transition-all duration-200",
                compacto ? "min-h-9 rounded-full text-subhead" : "min-h-10 rounded-[9px] text-subhead",
                on ? "bg-card text-label shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_2px_8px_rgb(0_0_0/0.12)]" : "text-label-2 hover:text-label",
              )}
            >
              {v === "ejemplo" ? "Ejemplo" : "En vivo"}
            </button>
          </form>
        );
      })}
    </div>
  );
}
