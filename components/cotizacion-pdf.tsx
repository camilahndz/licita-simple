import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

export interface LineaPdf {
  nombre: string;
  detalle: string;
  cantidad: number;
  unidad: string;
  precio: number;
}

export interface DatosPdf {
  proveedor: string;
  rut: string;
  organismo: string;
  compra: string;
  codigo: string;
  fecha: string;
  validezDias: number;
  entregaDias: number;
  notas: string;
  lineas: LineaPdf[];
  esEjemplo: boolean;
}

const clp = (n: number) => "$" + Math.round(n).toLocaleString("es-CL");

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#111" },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  h1: { fontSize: 20, fontFamily: "Helvetica-Bold" },
  muted: { color: "#6c6c70" },
  sello: { marginTop: 6, fontSize: 9, color: "#b25000" },
  bloque: { marginBottom: 16 },
  label: { fontSize: 8, color: "#6c6c70", textTransform: "uppercase", marginBottom: 2 },
  tabla: { borderTop: "1pt solid #d1d1d6", marginTop: 8 },
  fila: { flexDirection: "row", borderBottom: "0.5pt solid #e5e5ea", paddingVertical: 6 },
  cab: { flexDirection: "row", paddingVertical: 6, borderBottom: "1pt solid #d1d1d6" },
  cProd: { flex: 5 },
  cCant: { flex: 1.4, textAlign: "right" },
  cPrecio: { flex: 1.8, textAlign: "right" },
  cTotal: { flex: 2, textAlign: "right" },
  b: { fontFamily: "Helvetica-Bold" },
  totales: { marginTop: 12, alignSelf: "flex-end", width: 220 },
  tFila: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  pie: { position: "absolute", bottom: 30, left: 40, right: 40, fontSize: 8, color: "#8e8e93" },
});

export function CotizacionPdf({ d }: { d: DatosPdf }) {
  const neto = d.lineas.reduce((t, l) => t + l.cantidad * l.precio, 0);
  const iva = neto * 0.19;
  return (
    <Document title={`Cotización ${d.codigo}`} author={d.proveedor}>
      <Page size="LETTER" style={s.page}>
        <View style={s.top}>
          <View>
            <Text style={s.h1}>Cotización</Text>
            <Text style={s.muted}>Borrador · {d.fecha}</Text>
            {d.esEjemplo && <Text style={s.sello}>DATOS DE EJEMPLO — no usar para postular</Text>}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.b}>{d.proveedor}</Text>
            <Text style={s.muted}>RUT {d.rut}</Text>
          </View>
        </View>

        <View style={s.bloque}>
          <Text style={s.label}>Para</Text>
          <Text style={s.b}>{d.organismo}</Text>
          <Text>{d.compra}</Text>
          <Text style={s.muted}>ID {d.codigo}</Text>
        </View>

        <View style={s.cab}>
          <Text style={[s.cProd, s.b]}>Producto</Text>
          <Text style={[s.cCant, s.b]}>Cant.</Text>
          <Text style={[s.cPrecio, s.b]}>Precio neto</Text>
          <Text style={[s.cTotal, s.b]}>Total neto</Text>
        </View>
        {d.lineas.map((l, i) => (
          <View key={i} style={s.fila} wrap={false}>
            <View style={s.cProd}>
              <Text>{l.nombre}</Text>
              <Text style={s.muted}>{l.detalle}</Text>
            </View>
            <Text style={s.cCant}>
              {l.cantidad} {l.unidad}
            </Text>
            <Text style={s.cPrecio}>{clp(l.precio)}</Text>
            <Text style={s.cTotal}>{clp(l.cantidad * l.precio)}</Text>
          </View>
        ))}

        <View style={s.totales}>
          <View style={s.tFila}>
            <Text>Neto</Text>
            <Text>{clp(neto)}</Text>
          </View>
          <View style={s.tFila}>
            <Text>IVA 19%</Text>
            <Text>{clp(iva)}</Text>
          </View>
          <View style={[s.tFila, { borderTop: "1pt solid #111", marginTop: 4, paddingTop: 6 }]}>
            <Text style={s.b}>Total</Text>
            <Text style={s.b}>{clp(neto + iva)}</Text>
          </View>
        </View>

        <View style={[s.bloque, { marginTop: 24 }]}>
          <Text style={s.label}>Condiciones</Text>
          <Text>Validez de la oferta: {d.validezDias} días corridos.</Text>
          <Text>Plazo de entrega: {d.entregaDias} días hábiles desde la orden de compra.</Text>
          {d.notas ? <Text style={{ marginTop: 6 }}>{d.notas}</Text> : null}
        </View>

        <Text style={s.pie} fixed>
          Generado con Licita Simple (prototipo universitario). Revise las bases de la licitación antes de ofertar.
        </Text>
      </Page>
    </Document>
  );
}
