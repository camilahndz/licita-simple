# Design system — Licita Simple

Estilo: Apple (iOS 26 en celular; iPadOS/macOS en computador), fijado por la usuaria. Modo: Operate. Es web: funciona en celular y en computador. Fuente de verdad de los tokens: `app/globals.css`.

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
- Momento de autor: **el cruce** en el detalle — barras de precio crecen (`.crecer`) y los ✓ aparecen fila a fila (`.marcar`, 45 ms por fila, tope 12).
- Continuidad: fundido corto al navegar (`app/template.tsx`, `.entrada`, 320 ms).
- Respuesta: presión táctil `.pressable`, hover sutil en computador, chevrons que se desplazan 2 px.
- `prefers-reduced-motion`: solo fundidos, sin desplazamientos ni pulsos.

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
- **Landing `/`** (estilo apple.com, medido en `notas-estilo-apple.md`): una idea por sección. Orden: encabezado (logo, 3 enlaces, botón chico desde `sm`) → **inicio** (título literal "Busca compras municipales y arma tu cotización.", bajada "Para pymes de la Región de Coquimbo…", botón principal, enlace azul "Cómo funciona ›", línea de datos oficiales; a la derecha la demostración) → **Cómo funciona** (título "Tu próxima venta ya está publicada." + 3 pasos Busca/Compara/Cotiza con fragmentos reales de la app) → **Para tu negocio** (3 fotos por rubro, sin zoom) → **Preguntas frecuentes** (desplegables) → **cierre claro y centrado** → pie. Fondos alternados `--bg-grouped` / `--bg-card`; sin franjas oscuras, sin eyebrow sobre los títulos, sin fotos decorativas ni logos de clientes (no hay clientes reales).
- **Demostración** (`components/landing/demo-animada.tsx`): actúa el proceso en bucle — Busca (llegan compras, se descartan las de otro rubro) → Compara (✓ producto a producto) → Calcula (sube el monto, "¿Te conviene postular?" + "Muy buena"; dura 4 s, el resto ~2,7 s) → Cotiza ("Lista para enviar"). Pasos tocables (saltar a uno la deja en pausa), **botón de pausa** de 44 px (WCAG 2.2.2), se pausa fuera de pantalla y con "reducir movimiento" queda fija en Calcula. La caja "Podrías vender" está siempre visible (muestra "—" antes de calcular) para que no quede hueco.
- **Botón principal único:** "Ver las compras de hoy" en encabezado, inicio y cierre (lleva a `/entrar` o a `/hoy` si hay sesión). Píldora `--tint`, texto blanco peso 500, sin flecha; al pasar el mouse se oscurece (no crece). Secundario: enlace `--tint` con chevron, sin subrayado.
- **Tipografía de la portada** (`app/globals.css`): `.titulo-portada` clamp(44→64 px, 3 líneas en computador), peso 600, interlineado 1,05, tracking −0,02em; `.titulo-seccion` clamp(32→56 px), 600, 1,07, −0,012em (un solo tamaño para todos los h2). Solo pesos 600 y 400/500; nada de 700. Aire entre secciones 64 px (celular) / 112 px (computador).
- **Excepción de color:** `.portada` cambia `--label` a **#1D1D1F** en modo claro (como apple.com). Solo en la portada; la app sigue con #000. En modo oscuro no cambia.
- **Entrar `/entrar`:** panel azul de marca (computador) + botón único "Entrar a la demo" y aviso de prototipo.
- **Empezar `/empezar`:** 3 pasos con barra de progreso; rubros como tarjetas seleccionables con ícono de color; comunas como píldoras.
- Momento de autor de la portada: solo la demostración. El título no se anima y no hay animaciones de fondo (se eliminaron `.revela` y el mapa radar).
