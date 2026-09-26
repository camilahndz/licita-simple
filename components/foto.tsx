"use client";

import { Hammer } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Foto con respaldo: si la imagen no carga (sin internet), muestra un fondo sólido con ícono. */
export function Foto({
  src,
  alt,
  className,
  prioridad = false,
}: {
  src: string;
  alt: string;
  className?: string;
  prioridad?: boolean;
}) {
  const [fallo, setFallo] = useState(false);
  if (fallo) {
    return (
      <div role="img" aria-label={alt} className={cn("grid place-items-center bg-fill-strong text-label-3", className)}>
        <Hammer className="size-1/4 max-h-16 max-w-16" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : "auto"}
      decoding="async"
      onError={() => setFallo(true)}
      className={cn("object-cover bg-fill-strong", className)}
    />
  );
}
