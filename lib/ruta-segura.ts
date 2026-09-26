/** Solo acepta rutas internas ("/hoy"), nunca "//otro-sitio.com" ni direcciones completas. */
export function rutaInterna(ruta: string | null | undefined, porDefecto = "/hoy") {
  if (!ruta || !ruta.startsWith("/") || ruta.startsWith("//") || ruta.includes("\\")) return porDefecto;
  return ruta;
}
