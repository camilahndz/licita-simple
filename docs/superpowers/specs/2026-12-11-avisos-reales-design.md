# Avisos con compras reales (diseño corto)

Fecha: 2026-12-11 · Tamaño: cambio chico

## Por qué
La web se siente estática y no entrega valor: abre en datos de ejemplo, los avisos de Telegram casi nunca salen (solo "Muy buena", calculada contra la lista inventada de Ferretería Don Tito) y el mensaje de prueba es texto fijo. Camila hace de dueña de la ferretería y quiere recibir compras reales de Mercado Público en su Telegram.

## Objetivos
- Avisar por Telegram cada compra real y abierta del rubro en las comunas del perfil, con su etiqueta y el motivo.
- Que el mensaje de prueba muestre una compra real, con el mismo formato que un aviso.
- Que una cuenta conectada vea "En vivo" por defecto.

## No objetivos
- Guardar la lista de precios propia (camino B, siguiente paso).
- Cambiar la regla de conveniencia o la búsqueda en Mercado Público.

## Anti-objetivos
- Inventar o acomodar datos para que haya "Muy buenas".
- Mandar el mismo aviso dos veces, o inundar el chat.

## Caminos considerados
- **A. Avisar toda compra real del rubro (elegido por Camila).** Funciona desde la primera búsqueda sin inventar nada. Riesgo: muchos mensajes; se controla con resumen.
- B. Guardar la lista de precios propia. Producto completo, más trabajo; queda para después.
- C. Agrandar la lista de Don Tito. Descartado: acomoda datos y rompe "lo inventado se ve inventado".

## Diseño
1. **Qué se avisa** (`lib/avisos.ts` `comprasParaAvisar`): toda compra con `diasAlCierre >= 0` no avisada antes, sin importar la etiqueta. Orden: por conveniencia.
2. **Formato** (`mensajeNuevaCompra`): agrega una línea con el motivo (`porQue`). Se mantiene texto plano.
3. **Resumen** (`enviarAvisosNuevas`): si en una corrida hay más de 5 compras nuevas para un usuario, se manda UN mensaje resumen (las 5 más convenientes con nombre, comuna, etiqueta y enlace, más "y N más en la app: enlace"). Todas quedan registradas como avisadas, para no repetirlas. *(Decisión de Claude: así la primera corrida, que encuentra todas las abiertas de golpe, no satura el chat.)*
4. **Recordatorio de cierre**: solo para compras avisadas cuya etiqueta sea Muy buena o Buena. *(Decisión de Claude: recordar las "Con calma" sería ruido.)*
5. **Mensaje de prueba** (`app/api/telegram/prueba`): busca las compras reales del perfil (`analisisParaPerfil`), toma la más conveniente y manda `mensajeNuevaCompra` con un encabezado "Mensaje de prueba: así llega un aviso real". Si hoy no hay ninguna, lo dice y explica cuándo se busca de nuevo. No registra el aviso (no cuenta como enviado).
6. **Vista por defecto** (`lib/compras.ts` `vistaGuardada`): sin cookie, con sesión iniciada → "vivo"; sin sesión → "ejemplo" (la demo de la presentación no cambia).

## Pruebas
Actualizar `lib/avisos.test.ts` y `lib/avisos-servidor.test.ts`: aviso de compra "Buena" y "Con calma", resumen con 6+ compras, recordatorio que ignora "Con calma".

## Queda para el implementador
Texto exacto del resumen y del caso "sin compras hoy".
