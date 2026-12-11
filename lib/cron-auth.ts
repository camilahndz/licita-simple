/** Las rutas /api/cron/* solo responden con "Authorization: Bearer <CRON_SECRET>". */
export function cronAutorizado(request: Request) {
  const secreto = process.env.CRON_SECRET;
  return Boolean(secreto) && request.headers.get("authorization") === `Bearer ${secreto}`;
}
