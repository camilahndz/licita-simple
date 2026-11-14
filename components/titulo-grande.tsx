"use client";

import { ChevronLeft, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Título grande de iOS: en celular, al hacer scroll se esconde y aparece una barra
 * de vidrio con el título pequeño. En computador el título queda fijo en su lugar.
 * `ejemplo` muestra la cinta única "Estás viendo datos de ejemplo".
 */
export function TituloGrande({
  titulo,
  subtitulo,
  derecha,
  volver,
  ejemplo = false,
}: {
  titulo: string;
  subtitulo?: ReactNode;
  derecha?: ReactNode;
  volver?: { href: string; texto: string };
  ejemplo?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [compacto, setCompacto] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setCompacto(!e.isIntersecting), { rootMargin: "-52px 0px 0px 0px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <div
        className={cn(
          "no-print fixed inset-x-0 top-0 z-30 mx-auto flex h-[calc(56px+var(--safe-top))] max-w-[560px] flex-col items-center justify-end px-4 pb-2.5 transition-opacity duration-200 lg:hidden",
          compacto ? "glass opacity-100" : "pointer-events-none opacity-0",
        )}
        style={{ borderRadius: 0 }}
        aria-hidden={!compacto}
      >
        {volver && (
          <Link href={volver.href} className="absolute bottom-2 left-2 flex min-h-11 items-center text-body text-tint">
            <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden />
            {volver.texto}
          </Link>
        )}
        <span className="text-headline font-semibold">{titulo}</span>
        {ejemplo && <span className="text-caption font-medium text-label-2">Datos de ejemplo</span>}
      </div>

      <header className="px-5 pt-[calc(var(--safe-top)+14px)] lg:px-4 lg:pt-10">
        <div className="flex min-h-11 items-center justify-between lg:min-h-0">
          {volver ? (
            <Link href={volver.href} className="-ml-2 flex min-h-11 items-center text-body text-tint hover:opacity-80">
              <ChevronLeft className="size-6" strokeWidth={2.4} aria-hidden />
              {volver.texto}
            </Link>
          ) : (
            <span />
          )}
          {derecha}
        </div>
        <h1 ref={ref} className="mt-1 text-large-title font-semibold lg:text-[2.5rem] lg:leading-tight">
          {titulo}
        </h1>
        {(subtitulo || ejemplo) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-body text-label-2">
            {subtitulo}
            {ejemplo && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-soft px-2.5 py-1 text-footnote font-medium text-label-2">
                <FlaskConical className="size-3.5" strokeWidth={2.2} aria-hidden />
                Estás viendo datos de ejemplo
              </span>
            )}
          </div>
        )}
      </header>
    </>
  );
}
