"use client";

import { FileCheck2, Store, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/hoy", label: "Hoy", Icono: Sun },
  { href: "/documentos", label: "Documentos", Icono: FileCheck2 },
  { href: "/mi-negocio", label: "Mi negocio", Icono: Store },
];

/** Barra de pestañas flotante de vidrio (iOS 26). Se oculta en pantallas de tarea (detalle, cotización). */
export function TabBar() {
  const path = usePathname();
  if (path.startsWith("/compra/") || path.startsWith("/cotizacion/")) return null;

  return (
    <nav
      aria-label="Secciones"
      className="no-print fixed inset-x-0 bottom-0 z-40 flex justify-center lg:hidden px-4 pb-[max(var(--safe-bottom),14px)]"
    >
      <ul className="vidrio-liquido flex w-full max-w-[400px] items-stretch justify-between gap-1 rounded-full p-1.5">
        {TABS.map(({ href, label, Icono }) => {
          const activo = path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] font-semibold transition-colors duration-200",
                  activo ? "bg-tint-soft text-tint" : "text-label hover:text-tint",
                )}
              >
                <Icono className="size-[22px]" strokeWidth={activo ? 2.3 : 1.9} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
