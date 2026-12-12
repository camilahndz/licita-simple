# Design system — Licita Simple

Estilo: **sobrio y claro** (opción A, elegido por Camila 2026-12-11; antes era estilo Apple). Letra Geist en toda la app, azul marino #0B1B2B + azul de acción #0B5CD6, bordes finos de 1 px en vez de sombras, radios 16/14/10 px, botones principales rectangulares redondeados (no píldora), barra lateral plana con borde. Los tokens nuevos están en `app/globals.css`; la tabla de abajo es la paleta anterior y queda como referencia histórica. Modo: Operate. Es web: funciona en celular y en computador. Fuente de verdad de los tokens: `app/globals.css`.

## Principios
- Se siente nativa de iPhone: fondo agrupado, listas insetas, título grande que colapsa, barra de pestañas flotante de vidrio.
- La decisión manda sobre la foto: primero cuánto podrías vender y cuánto tienes; la foto es apoyo.
- Un solo color de acento (azul). Verde/ámbar/rojo solo para estado (conveniencia, semáforo, documentos).
- Cada número va acompañado de una frase que lo explica.

## Color (claro / oscuro)
| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg-grouped` | #F2F2F7 | #000000 | fondo de pantalla |
| `--bg-card` | #FFFFFF | #1C1C1E | tarjetas y listas |
| `--bg-fill` | #F2F2F7 | #2C2C2E | campos, pistas de barras |
| `--label` | #000 | #FFF | texto principal |
| `--label-2` | #6C6C70 | #AEAEB2 | texto secundario (AA sobre blanco y gris) |
| `--tint` | #0066CC | #0A84FF | acciones, enlaces, "Buena" |
| `--green` / `--green-ink` | #34C759 / #1F7A36 | #30D158 | "Muy buena", vigente, 5+ días |
| `--orange` / `--orange-ink` | #FF9500 / #B25000 | #FF9F0A / #FFB340 | por vencer, cierra en 1–4 días |
| `--red` / `--red-ink` | #FF3B30 / #C4000F | #FF453A / #FF6961 | vencido, cierra hoy |

Regla: `*-ink` para texto, color base para rellenos y puntos, `*-soft` para fondos de chips.

## Dos formatos
- **Celular (<1024 px):** título grande que colapsa, barra de pestañas de vidrio abajo, botón principal flotante.
- **Computador (≥1024 px):** barra lateral estilo Mac (secciones + selector Ejemplo/En vivo para la presentadora), contenido en dos columnas, botones en su lugar. Sin barra de pestañas ni título colapsable.

## Tipografía
San Francisco en equipos Apple; **Inter autoalojada** (next/font, ejes opsz) en Windows/Android, con `cv11`/`ss03` y tracking −0.011em en texto y −0.022em en títulos. Escala de Dynamic Type en rem: `text-large-title` 34 · `title-1` 28 · `title-2` 22 · `title-3` 20 · `headline` 17 semibold · `body` 17 · `callout` 16 · `subhead` 15 · `footnote` 13 · `caption` 12. Números con `.num` (cifras tabulares).
Importante: `lib/utils.ts` registra esta escala en `cn()` para que no la confunda con colores.

## Forma y profundidad
Radios: tarjeta 26 px (`rounded-card`), lista 20 px (`rounded-group`), miniatura 12 px (`rounded-thumb`), botones y chips en píldora. Sombra de tarjeta suave solo en modo claro.
Vidrio: `.vidrio-liquido` (Liquid Glass de iOS 26 / macOS Tahoe: translúcido + desenfoque + canto de luz de 1 px + sombra) en la barra lateral flotante y la barra de pestañas; `.pastilla-vidrio` para la sección activa. `.glass` en la barra de título compacta y el botón fijo; `.glass-dark` en chips sobre fotos.

## Componentes
- `TituloGrande`: título grande + barra compacta de vidrio al hacer scroll.
- `TabBar`: 3 pestañas (Hoy, Documentos, Mi ferretería); se oculta en detalle y cotización.
- `Segmentado`: control segmentado iOS (Ejemplo / En vivo).
- `TarjetaDestacada` / `FilaCompra`: la mejor compra / fila con `IconoCategoria` (cuadrado de color estilo Ajustes). `BarraLateral`: navegación en computador.
- `EtiquetaChip`, `Semaforo`, `BarraCobertura`, `DatoEjemplo` (sello obligatorio para datos inventados).
- Tabla del cruce: `components/ui/table` (shadcn) dentro de una lista inset.
- Switch estilo iOS: 51×31 px, verde al activarse.

## Movimiento
- Todo movimiento nuevo usa **Motion** (`motion/react`, motion.dev) desde `components/movimiento.tsx`, con `MotionConfig reducedMotion="user"`. Nada de keyframes hechos a mano.
- Continuidad: fundido de opacidad al navegar (`app/template.tsx` con `FundidoPantalla`, 250 ms; sin transform para no romper lo `fixed`).
- Detalle de compra: barras Tú vs Estado crecen una vez al verse (`BarraCrece`).
- Respuesta: presión táctil `.pressable`, hover sutil en computador.

## Reglas anti "hecho con IA"
- Sin puntos "·" como separador: usar comas, saltos de línea o espacio.
- Un solo botón principal por pantalla; el resto son enlaces.
- Sin dato repetido en la misma vista (p. ej. "Tienes 5 de 5" y además los 5 chips).
- Sin íconos genéricos como logo; el nombre en texto basta.
- Sin animaciones decorativas en bucle; una entrada al cargar y listo.

## Portada "Lo de hoy"
Orden: (celular) franja de documento vencido → **una línea gris** que dice por dónde empezar ("Empieza por la Municipalidad de X: cierra hoy.", sin repetir lo que dice la lista) → **Cierran hoy o mañana** → una tarjeta destacada (foto en franja angosta de 96 px sin zoom, **"Podrías vender $X"** y "Tienes N de M") → listas con ícono de categoría y monto a la derecha → "¿Cómo las ordenamos?" al final.
- Cabecera de cada lista: título 600 (+ cantidad en gris) a la izquierda y "Podrías vender" en gris chico a la derecha, alineado con los montos. Nada de etiquetas sueltas entre título y lista.
- Cinta "Estás viendo datos de ejemplo": gris (`bg-gray-soft`, `text-label-2`), no ámbar. Sigue visible siempre en modo Ejemplo.
- Documentos (computador): tarjeta neutra `bg-card` con ícono de color (rojo si hay vencido, verde si está al día) y botón **azul** "Renovar". El rojo se reserva para "Cierra hoy" y lo vencido; los títulos de sección no llevan punto de color.
- Pesos: títulos y montos en 600 (el título grande también); sin 700 en esta pantalla.
- Nombres de organismo: "La Municipalidad de X" (`nombreCorto` en `lib/mapeo.ts`), nunca "Muni".

## Imágenes
Fotos de Unsplash (licencia Unsplash) enlazadas desde `lib/imagenes.ts`, elegidas por familia de producto ONU. Sin internet, `<Foto>` muestra un fondo sólido con ícono.

## Detalle de la compra
Una sola decisión ("¿armo la cotización?"). Orden: título + cierre → **tarjeta de decisión** (Podrías vender, 3 señales cortas ✓/✕/—, y barras Tú vs Estado solo si hay precio de referencia) → botón "Armar cotización" con, si aplica, una línea de aviso de documentos → lista de productos con estado en palabras (Lo tienes / Parecido / Te falta stock / No lo tienes) → "Datos de la compra" plegado.
Reglas de texto: cada idea una vez; señales de ≤6 palabras; nada de explicaciones del sistema en pantalla; una falta de datos se marca con "—" gris, nunca con ✓.

## Pantallas públicas (modo Persuade)
- **Landing `/`** — estilo **A "Sobrio y claro"** (elegido por Camila, 2026-12-11; referencias Stripe/Fintoc): fondo blanco y gris #F7F8FA alternados, texto azul marino #0B1B2B, acento #0B5CD6, letra **Geist** solo en la portada, botón rectangular (radio 8 px), siempre en modo claro (variables sobrescritas en `.portada`).
- Estructura estudiada en shotbase.com (Next.js + Motion; entrada del inicio con opacidad/subida/escala y curva (.16,1,.3,1), cinta de logos, secciones con etiqueta en píldora, filas alternadas con brillo de color, bento, grilla de 6, preguntas en tarjetas grises, cierre oscuro). Textos, marca y archivos son propios.
- Orden: inicio con **foto del edificio municipal** (`public/portada/municipio.jpg`, aportada por Camila) + degradado azul → blanco, barra flotante oscura tipo píldora, título/bajada/botón blancos y la captura real `app-hoy.png` en ventana → cinta de las 15 comunas → banda oscura con 4 atajos (Avisos, Compara, Cotiza, Documentos) → una sección por función (Avisos: pila de avisos de Telegram; Compara: `CruceAnimado`; Cotiza: captura + 2 tarjetas con barras Tú vs Estado y pasos Revisas/Ajustas/Descargas; Documentos: captura + barra segmentada) → grilla de 6 → preguntas → cierre oscuro con el segundo botón y pie.
- Animaciones (Motion, ideas de designbookmark.com/motion): entrada escalonada, aparecer al ver, cinta, pila de notificaciones, odómetro, lista que se marca, barra de pasos, barra segmentada, enlaces que ruedan. Piezas en `components/landing/animados.tsx`.
- Para rehacer las capturas (`app-hoy`, `app-cotizacion`, `app-documentos`): 1280×800, escala 2, sin sellos de ejemplo y con la franja de foto en color sólido.
- **Entrar `/entrar`:** panel azul de marca (computador) + botón único "Entrar a la demo" y aviso de prototipo.
- **Empezar `/empezar`:** 3 pasos con barra de progreso; rubros como tarjetas seleccionables con ícono de color; comunas como píldoras.
- Momento de autor de la portada: solo la demostración. El título no se anima y no hay animaciones de fondo (se eliminaron `.revela` y el mapa radar).
