import { notFound } from "next/navigation";
import { EditorCotizacion, type LineaEditable } from "@/components/editor-cotizacion";
import { DatoEjemplo } from "@/components/marcas";
import { TituloGrande } from "@/components/titulo-grande";
import { unaCompra } from "@/lib/compras";
import { perfilActual } from "@/lib/perfil";
import { cargarDocumentos } from "@/lib/datos";
import { fechaLarga, fechaLocalEnDias } from "@/lib/fechas";
import { nombreCorto } from "@/lib/mapeo";

export const metadata = { title: "Armar cotización · Licita Simple" };

export default async function Cotizacion({ params }: PageProps<"/cotizacion/[codigo]">) {
  const { codigo } = await params;
  const [a, docs, perfil] = await Promise.all([unaCompra(decodeURIComponent(codigo)), cargarDocumentos(), perfilActual()]);
  if (!a) notFound();

  const lineas: LineaEditable[] = a.lineas
    .filter((l) => l.producto)
    .map((l) => ({
      id: l.item.correlativo,
      nombre: l.item.nombreProducto || l.item.descripcion,
      detalle: l.producto!.nombre,
      cantidad: l.item.cantidad,
      unidad: l.item.unidad,
      precio: l.producto!.precio_neto,
      referencia: l.referenciaUnit,
    }));

  const faltan = a.total - a.cubiertos;

  return (
    <main className="pb-28">
      <TituloGrande
        titulo="Cotización"
        subtitulo={`Para ${nombreCorto(a.compra.organismo, a.compra.comuna).replace(/^La Municipalidad/, "la Municipalidad")}`}
        volver={{ href: `/compra/${encodeURIComponent(a.compra.codigo)}`, texto: "Compra" }}
      />
      <div className="mt-4 space-y-6 px-4 lg:mt-8">
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="rounded-full bg-warn-soft px-2.5 py-1 text-footnote font-semibold text-warn-ink">Borrador</span>
          <DatoEjemplo />
          {faltan > 0 && (
            <span className="text-footnote text-label-2">
              Dejamos fuera {faltan} {faltan === 1 ? "producto que no tienes" : "productos que no tienes"}.
            </span>
          )}
        </div>
        <EditorCotizacion
          lineas={lineas}
          cabecera={{
            proveedor: perfil.negocio,
            rut: docs.proveedor.rut,
            organismo: a.compra.organismo,
            compra: a.compra.nombre,
            codigo: a.compra.codigo,
            fecha: fechaLarga(fechaLocalEnDias(0)),
            esEjemplo: true,
          }}
        />
      </div>
    </main>
  );
}
