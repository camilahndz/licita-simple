"use client";

import { FileCheck2, LogOut, Store, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { href: "/hoy", label: "Lo de hoy", Icono: Sun },
  { href: "/documentos", label: "Mis documentos", Icono: FileCheck2 },
  { href: "/mi-negocio", label: "Mi negocio", Icono: Store },
];

/** Barra lateral para computador (como la de las apps de Apple en Mac y iPad). En celular se usa la barra de pestañas. */
export function BarraLateral({ habil, negocio }: { habil: boolean; negocio: string }) {
  const path = usePathname();
  const enCompra = path.startsWith("/compra/") || path.startsWith("/cotizacion/");

  return (
    <aside className="no-print sticky top-0 hidden h-dvh w-[264px] shrink-0 border-r border-separator bg-card lg:block">
      <div className="flex h-full flex-col px-3 py-5">
      <div className="flex items-center gap-2.5 px-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-label text-[11px] font-bold text-grouped" aria-hidden>
          LS
        </span>
        <div className="leading-tight">
          <p className="text-headline font-semibold tracking-[-0.01em]">Licita Simple</p>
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
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-subhead transition-[background-color,color,box-shadow] duration-200",
                    activo ? "bg-fill font-semibold text-label" : "text-label-2 hover:bg-fill hover:text-label",
                  )}
                >
                  <Icono className={cn("size-5", activo ? "text-tint" : "text-label-2")} strokeWidth={2} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {href === "/documentos" && !habil && (
                    <span
                      className={cn("size-2.5 rounded-full", "bg-bad")}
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
        <div className="flex items-center justify-end gap-2 px-1">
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
