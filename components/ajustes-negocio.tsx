"use client";

import { FileSpreadsheet, Upload } from "lucide-react";
import Papa from "papaparse";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { COMUNAS_POR_PROVINCIA, TODAS_LAS_COMUNAS } from "@/lib/rubros";

const COLUMNAS = ["sku", "nombre", "codigo_onu", "unidad", "precio_neto", "stock"];

const switchIos =
  "data-[size=default]:h-[31px] data-[size=default]:w-[51px] data-checked:bg-ok [&>span]:group-data-[size=default]/switch:size-[27px]";

export function SubirLista() {
  const input = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<{ tipo: "ok" | "error" | "pronto"; texto: string; filas?: string[][] } | null>(null);

  function leer(archivo: File) {
    if (/\.(xlsx|xls)$/i.test(archivo.name)) {
      setEstado({ tipo: "pronto", texto: "Leer Excel llega en el próximo avance. Por ahora guarda tu planilla como CSV." });
      return;
    }
    Papa.parse<Record<string, string>>(archivo, {
      header: true,
      skipEmptyLines: true,
      complete: (r) => {
        const faltan = COLUMNAS.filter((c) => !r.meta.fields?.includes(c));
        if (faltan.length) {
          setEstado({ tipo: "error", texto: `A tu archivo le faltan estas columnas: ${faltan.join(", ")}.` });
          return;
        }
        setEstado({
          tipo: "ok",
          texto: `Leímos ${r.data.length} productos. Revisa que se vean bien (vista previa, todavía no se guardan).`,
          filas: r.data.slice(0, 4).map((f) => [f.nombre, f.precio_neto]),
        });
      },
      error: () => setEstado({ tipo: "error", texto: "No pudimos leer el archivo." }),
    });
  }

  return (
    <div className="px-4 py-4">
      <input
        ref={input}
        type="file"
        accept=".csv,.xlsx,.xls,text/csv"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && leer(e.target.files[0])}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-tint-soft text-headline font-semibold text-tint transition-transform active:scale-[0.98]"
      >
        <Upload className="size-5" aria-hidden />
        Subir lista nueva (CSV o Excel)
      </button>
      <p className="mt-2 text-footnote text-label-2">Columnas: sku, nombre, codigo_onu, unidad, precio_neto, stock.</p>
      {estado && (
        <div role="status" className="mt-3 rounded-2xl bg-fill p-3">
          <p className={estado.tipo === "error" ? "text-callout text-bad-ink" : estado.tipo === "pronto" ? "text-callout text-warn-ink" : "text-callout"}>
            {estado.texto}
          </p>
          {estado.filas && (
            <ul className="mt-2 space-y-1 text-subhead text-label-2 num">
              {estado.filas.map(([n, p], i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className="truncate">{n}</span>
                  <span>${Number(p).toLocaleString("es-CL")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Comunas de despacho: se guardan en el perfil y filtran "Lo de hoy". */
export function Comunas({ iniciales, perfil }: { iniciales: string[]; perfil: { negocio: string; rubro: string } }) {
  const router = useRouter();
  const [elegidas, setElegidas] = useState<string[]>(iniciales);
  const [guardando, setGuardando] = useState(false);

  async function cambiar(comuna: string, on: boolean) {
    const nuevo = on ? [...elegidas, comuna] : elegidas.filter((c) => c !== comuna);
    if (!nuevo.length) return; // al menos una comuna
    setElegidas(nuevo);
    setGuardando(true);
    await fetch("/api/perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...perfil, comunas: nuevo }),
    }).catch(() => null);
    setGuardando(false);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {COMUNAS_POR_PROVINCIA.map((p) => (
        <div key={p.provincia}>
          <h3 className="mb-1.5 px-4 text-footnote font-medium text-label-2">Provincia de {p.provincia}</h3>
          <ul className="group-list">
            {p.comunas.map((c) => (
              <li key={c}>
                <label className="flex min-h-[52px] cursor-pointer items-center justify-between px-4">
                  <span className="text-body">{c}</span>
                  <Switch checked={elegidas.includes(c)} onCheckedChange={(v) => cambiar(c, v)} className={switchIos} />
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="px-4 text-footnote text-label-2 num" aria-live="polite">
        {guardando ? "Guardando…" : `Despachas a ${elegidas.length} de ${TODAS_LAS_COMUNAS.length} comunas.`}
      </p>
    </div>
  );
}

export function IconoPlanilla() {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-ok text-white">
      <FileSpreadsheet className="size-6" aria-hidden />
    </span>
  );
}
