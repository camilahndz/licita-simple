"use client";

import { FileCheck2, FlaskConical, LogOut, Radar, Store, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Vista } from "@/lib/compras";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { href: "/hoy", label: "Lo de hoy", Icono: Sun },
  { href: "/documentos", label: "Mis documentos", Icono: FileCheck2 },
  { href: "/mi-negocio", label: "Mi negocio", Icono: Store },
];

/** Barra lateral para computador (como la de las apps de Apple en Mac y iPad). En celular se usa la barra de pestañas. */
export function BarraLateral({ vista, habil, negocio }: { vista: Vista; habil: boolean; negocio: string }) {
  const path = usePathname();
  const enCompra = path.startsWith("/compra/") || path.startsWith("/cotizacion/");

  return (
    <aside className="no-print sticky top-0 hidden h-dvh w-[296px] shrink-0 p-3 lg:block">
      <div className="vidrio-liquido flex h-full flex-col rounded-[28px] px-4 py-6">
      <div className="flex items-center gap-3 px-2">
        <span className="grid size-10 place-items-center rounded-[11px] bg-tint text-white">
          <Radar className="size-6" strokeWidth={2.2} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-headline font-bold tracking-[-0.02em]">Licita Simple</p>
          <p className="truncate text-footnote text-label-2">{negocio}</p>
        </div>
      </div>

      <nav aria-label="Secciones" className="mt-8">
        <ul className="space-y-1">
          {SECCIONES.map(({ href, label, Icono }) => {
            const activo = href === "/hoy" ? path === "/hoy" || enCompra : path.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={activo ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-full px-3.5 text-body font-medium transition-[background-color,color,box-shadow] duration-200",
                    activo ? "pastilla-vidrio text-white" : "text-label hover:bg-[var(--hover-vidrio)]",
                  )}
                >
                  <Icono className={cn("size-5", activo ? "text-white" : "text-tint")} strokeWidth={2} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {href === "/documentos" && !habil && (
                    <span
                      className={cn("size-2.5 rounded-full", activo ? "bg-white" : "bg-bad")}
                      aria-label="Tienes un documento vencido"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-3 px-1">
        <p className="px-1 text-footnote font-medium text-label-2">Qué muestra la app</p>
        <div className="grid grid-cols-2 rounded-full bg-[rgb(120_120_128/0.14)] p-[3px]" role="tablist">
          {(["ejemplo", "vivo"] as const).map((v) => (
            <a
              key={v}
              href={`/api/vista?ver=${v}&volver=${encodeURIComponent(path)}`}
              role="tab"
              aria-selected={vista === v}
              className={cn(
                "flex min-h-9 items-center justify-center rounded-full text-subhead font-semibold transition-all duration-200",
                vista === v ? "bg-card text-label shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_2px_8px_rgb(0_0_0/0.12)]" : "text-label-2 hover:text-label",
              )}
            >
              {v === "ejemplo" ? "Ejemplo" : "En vivo"}
            </a>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="flex items-center gap-1.5 text-footnote text-label-2">
            <FlaskConical className="size-3.5 shrink-0" aria-hidden />
            Prototipo
          </p>
          <a href="/api/sesion?accion=salir" className="flex min-h-9 items-center gap-1 text-footnote font-semibold text-tint hover:opacity-80">
            <LogOut className="size-3.5" aria-hidden />
            Salir
          </a>
        </div>
      </div>
      </div>
    </aside>
  );
}
