// Tipos compartidos por toda la app.

export type Fuente = "demo" | "api";

export interface ItemCompra {
  correlativo: number;
  codigoProducto: string; // 8 dígitos ONU/UNSPSC, siempre como texto
  nombreProducto: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
}

export interface Compra {
  codigo: string;
  nombre: string;
  organismo: string;
  comuna: string;
  region: string;
  tipo: string; // L1, LE, LP...
  montoEstimado: number | null;
  fechaPublicacion: string | null; // ISO
  fechaCierre: string; // ISO
  items: ItemCompra[];
  frase: string | null; // "200 sacos de cemento" (solo demo)
  fuente: Fuente;
}

export interface Producto {
  sku: string;
  nombre: string;
  codigo_onu: string;
  unidad: string;
  precio_neto: number;
  stock: number;
}

export interface PrecioReferencia {
  nombre: string;
  precio_promedio: number;
  compras_consideradas: number;
}

export type EstadoLinea = "cubre" | "parecido" | "stock_corto" | "no_cubre";

export interface LineaCruce {
  item: ItemCompra;
  producto: Producto | null;
  estado: EstadoLinea;
  subtotal: number | null; // precio_neto * cantidad
  referenciaUnit: number | null;
  subtotalReferencia: number | null;
}

export type Etiqueta = "muy_buena" | "buena" | "con_calma";

export interface Criterio {
  ok: boolean | null; // null = no se puede saber (ej.: sin precio de referencia)
  texto: string;
}

export interface Analisis {
  compra: Compra;
  lineas: LineaCruce[];
  cubiertos: number;
  parecidos: number; // cubiertos con un producto de la misma familia, no el mismo código
  total: number;
  cobertura: number; // 0..1
  miTotal: number; // solo líneas cubiertas
  miTotalComparable: number; // solo líneas cubiertas que tienen precio de referencia
  totalReferencia: number | null; // mismas líneas, a precio de referencia
  lineasConReferencia: number;
  diferenciaPct: number | null; // (miTotal - ref) / ref
  diasAlCierre: number;
  etiqueta: Etiqueta;
  criterios: Criterio[];
  porQue: string;
}

export interface Documento {
  id: string;
  nombre: string;
  nombre_corto: string; // "certificado F30"
  para_que_sirve: string;
  donde_se_renueva: string;
  vence: string | null; // ISO; null = falta la fecha
  diasRestantes: number | null;
  estado: "vigente" | "por_vencer" | "vencido" | "sin_fecha";
}
