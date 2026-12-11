// Fechas en hora de Chile. Mercado Público entrega fechas locales sin zona
// ("2026-10-05T16:00:00"), así que trabajamos todo como fecha local de Santiago.

const TZ = "America/Santiago";

function partesHoy(hoy: Date = new Date()): { y: number; m: number; d: number } {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  const [y, m, d] = f.format(hoy).split("-").map(Number);
  return { y, m, d };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha local "YYYY-MM-DDTHH:MM:00" a n días de hoy. */
export function fechaLocalEnDias(n: number, hora = "15:00") {
  const { y, m, d } = partesHoy();
  const f = new Date(Date.UTC(y, m - 1, d + n));
  return `${f.getUTCFullYear()}-${pad(f.getUTCMonth() + 1)}-${pad(f.getUTCDate())}T${hora}:00`;
}

/** Días de calendario desde hoy hasta la fecha (0 = hoy, negativo = ya pasó). */
export function diasHasta(fechaLocal: string, hoy: Date = new Date()) {
  const { y, m, d } = partesHoy(hoy);
  const [fy, fm, fd] = fechaLocal.slice(0, 10).split("-").map(Number);
  return Math.round((Date.UTC(fy, fm - 1, fd) - Date.UTC(y, m - 1, d)) / 86_400_000);
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function fechaUTC(fechaLocal: string) {
  const [fy, fm, fd] = fechaLocal.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(fy, fm - 1, fd));
}

export function hora(fechaLocal: string) {
  return fechaLocal.slice(11, 16);
}

/** "hoy a las 15:00" · "mañana" · "el jueves" · "el 8 de octubre" */
export function cuandoCierra(fechaLocal: string) {
  const n = diasHasta(fechaLocal);
  const f = fechaUTC(fechaLocal);
  if (n <= 0) return `hoy a las ${hora(fechaLocal)}`;
  if (n === 1) return `mañana a las ${hora(fechaLocal)}`;
  if (n < 7) return `el ${DIAS[f.getUTCDay()]}`;
  return `el ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`;
}

/** "jueves 1 de octubre" */
export function fechaLarga(fechaLocal: string) {
  const f = fechaUTC(fechaLocal);
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`;
}

export function hoyLargo() {
  const t = fechaLocalEnDias(0);
  const s = fechaLarga(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function textoDias(n: number) {
  if (n < 0) return `Venció hace ${-n} ${-n === 1 ? "día" : "días"}`;
  if (n === 0) return "Cierra hoy";
  if (n === 1) return "Queda 1 día";
  return `Quedan ${n} días`;
}
