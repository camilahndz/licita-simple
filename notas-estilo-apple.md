# Notas de estilo: Apple vs. Licita Simple

Fase 1 del rediseño de la portada (`app/(publico)/page.tsx`). Aquí no hay cambios de código, solo mediciones y comparación.

**Qué se midió:** https://www.apple.com/cl/iphone/ y https://www.apple.com/cl/airpods/, en computador (1440 × 900 px) y en celular (390 × 844 px), el 13-11-2026. Se midió igual la portada local (`http://localhost:3000/`).

**Palabras que se usan abajo**
- **Interlineado:** espacio entre una línea de texto y la siguiente. Se escribe como múltiplo del tamaño de letra (1,05 = casi pegado; 1,47 = holgado).
- **Tracking:** espacio entre letras. Negativo = letras más juntas. Se escribe en `em` (fracción del tamaño de letra).
- **Acento:** el único color "de marca" que llama a la acción (en ambos casos, azul).
- **Píldora:** botón con bordes totalmente redondos.

---

## 1. Lo que hace Apple (medido)

### Tipografía
| Elemento | Computador | Celular |
|---|---|---|
| Título principal (h1 "iPhone", "AirPods 5") | 80 px · peso 600 · interlineado 1,05 · tracking −0,015em | 48 px · 600 · 1,08 · −0,003em |
| Título de sección ("Conoce a la familia.") | 56–64 px · 600 · 1,07 · −0,005em a −0,009em | 28–32 px · 600 · 1,14 · **+0,004em** (positivo) |
| Bajada destacada ("Descubre la magia de…") | 21 px · **600** · 1,19 | 14 px · 600 |
| Títulos de tarjeta | 17–24 px · 600 | 14–21 px · 600 |
| Texto normal | **17 px** · 400 · interlineado **1,47** · tracking −0,022em | 14 px · 400 · 1,43 |
| Letra chica (notas legales) | 12 px · gris 56 % | 12 px |

- Solo dos pesos: **600** para todo título y **400** para texto. No usa 700.
- Mientras más grande la letra, menos aprieta las letras. A 28 px en adelante el tracking queda casi en 0 o positivo.
- Los títulos terminan con punto y casi nunca pasan de una línea en computador.

### Espaciado
| | Computador | Celular |
|---|---|---|
| Aire arriba y abajo de cada sección | 112 px (iPhone) · 100–150 px (AirPods) | 56 px (iPhone) · 76–105 px (AirPods) |
| Ancho máximo del contenido | 1260 px (iPhone) · 940–980 px para bloques de texto (AirPods) | margen lateral 24 px |
| Título → contenido | ~60–70 px | ~32–40 px |

### Color
- **Fondos:** blanco `#FFFFFF`, gris claro `#F5F5F7` y casi blanco `#FAFAFC`, alternados por sección. El negro solo aparece *dentro* de fotos y tarjetas de producto, no como franja de cierre.
- **Texto principal:** `#1D1D1F` (casi negro, no negro puro). **Secundario:** `#6E6E73`. Letra chica: negro al 56 %.
- **Acento azul:** `#0071E3` en botones, `#0066CC` en enlaces (`#2997FF` sobre fondo oscuro).
- **Cuánto azul:** muy poco. En la página de iPhone el fondo azul ocupa menos del 1 % del área pintada. Los títulos **nunca** van en azul.

### Botones y enlaces
| | Apple |
|---|---|
| Botón principal | Píldora azul `#0071E3`, texto blanco **17 px peso 400**, relleno 11 × 21 px, **alto 44 px** (computador). En celular 14 px y 42 px de alto. |
| Botón chico | 36 px de alto (14 px) y 24 px (12 px, "Comprar" en tarjetas) |
| Acción secundaria | **Enlace azul sin subrayar** con "›" al final ("Comprar ›", "Más información ›"). A veces píldora con borde azul. |
| Jerarquía | Máximo **un** botón lleno + **un** enlace por bloque. La barra de arriba no tiene botón: solo enlaces. |
| Al pasar el mouse | Cambia el color de fondo. **No crece** (no hay escala). |

### Ritmo
- **Una idea por sección:** un título corto (2–5 palabras: "Conoce a la familia.", "Consiente a tu iPhone.", "Siempre bien acompañado.") y debajo una fila de tarjetas o un carrusel.
- Portada de producto: nombre + frase de 2–3 palabras ("iPhone Duo / Hola, hola.").
- Descripciones de producto de **8 a 12 palabras**.
- La información extra (precios, comparaciones) va en tarjetas o carruseles, no en párrafos.

### Movimiento
- Muchas transiciones, pero **todas cortas y de respuesta**: color 0,32 s, opacidad/posición 0,16–0,32 s. Sirven para hover y para menús.
- Animación propia: el video o la imagen principal, y alguna aparición al hacer scroll (1 elemento con "reveal" en iPhone).
- El video de AirPods trae **botón de pausa** visible.
- Los títulos **no** se animan línea por línea ni letra por letra.
- Respeta "reducir movimiento" del sistema (tiene reglas CSS para eso).

---

## 2. Tabla Apple vs. Licita Simple

Columna "¿Conviene ajustar?": **Sí** = diferencia clara que aleja la portada del estilo Apple. **No** = la diferencia es a propósito (accesibilidad o producto) y se mantiene.

| # | Aspecto | Apple | Licita Simple hoy (medido) | ¿Conviene ajustar? |
|---|---|---|---|---|
| 1 | Tracking del título principal | −0,015em (80 px) | **−0,045em** (88 px): 3 veces más apretado; letras casi pegadas | **Sí.** Llevarlo a ~−0,02em (Inter necesita un poco más que SF, no −0,045em). |
| 2 | Interlineado del título principal | 1,05 | 0,98 (las líneas casi se tocan) | **Sí.** Subir a ~1,05. |
| 3 | Tamaño del título principal | 80 px / 48 px | 88 px / 48 px | Leve. Bajar a ~80 px en computador. |
| 4 | Títulos de sección: interlineado | 1,07 | **1,42** en "Cómo funciona", "Para tu rubro", "Preguntas" (heredan el del texto: es un error, no una decisión) | **Sí.** Arreglar a ~1,07. |
| 5 | Títulos de sección: tracking | −0,005em (computador), +0,004em (celular) | −0,03em a −0,035em | **Sí.** Acercar a −0,01em. |
| 6 | Títulos de sección: tamaños | Uno solo: 56 px (computador) / 28–32 px (celular) | Tres distintos: 56, 52 y 48 px | **Sí.** Un solo tamaño para todos los h2. |
| 7 | Pesos | Solo 600 y 400 | 600, **700** (pasos y demo) y 500 | **Sí.** Sacar el 700 de la portada. |
| 8 | Bajada bajo el título | 21 px peso 600 o 17 px; frase de 8–12 palabras | 22 px peso 400 gris, **17 palabras** | **Sí.** Más corta. |
| 9 | Texto normal | 17 px · interlineado 1,47 | 17 px · 1,42 | No (diferencia mínima). |
| 10 | Texto en celular | Baja a 14 px | Se mantiene en 17 px | **No.** Regla de PRODUCT.md: letra base ≥17 px. |
| 11 | Color del texto principal | `#1D1D1F` | `#000000` negro puro | **Sí.** Usar `#1D1D1F` (más suave, igual pasa AA). |
| 12 | Gris secundario | `#6E6E73` | `#6C6C70` | No (prácticamente igual). |
| 13 | Fondo de página | Blanco / `#F5F5F7` / `#FAFAFC` alternados | `#F2F2F7` (gris "agrupado" de iOS, un poco azulado) y blanco | Opcional en la portada. `#F2F2F7` es correcto *dentro* de la app (estilo iOS); la web de Apple usa `#F5F5F7`. |
| 14 | Azul en títulos | Nunca | Segunda línea del título principal en azul | **Sí.** Título entero en `#1D1D1F`; el azul queda para botones y enlaces. |
| 15 | Cierre oscuro | No existe franja negra de cierre | Franja `#1D1D1F` con botón blanco | **Sí.** Quitar o pasar a fondo claro (se decide en fase 2). |
| 16 | Azul del botón | `#0071E3` (botón) y `#0066CC` (enlace) | `#0066CC` para todo | No. `#0066CC` pasa AA sobre gris; `#0071E3` con texto blanco también, pero no vale la pena tener dos azules. |
| 17 | Botón principal: texto | 17 px **peso 400**, sin ícono | 17 px **peso 600** + flecha → | **Sí.** Peso 400 (o 500), sin flecha. |
| 18 | Botón principal: alto | 44 px | 48 px | No. 48 px es más cómodo para el dedo y cumple ≥44 px. |
| 19 | Botón al pasar el mouse | Cambia de color | **Crece** (escala 1,02) | **Sí.** Cambiar color, no tamaño. |
| 20 | Acción secundaria | Enlace azul con "›", sin subrayado | Texto negro **subrayado** con flecha ↓ | **Sí.** Enlace azul "Cómo funciona ›". |
| 21 | Botón en la barra de arriba | Ninguno | Píldora blanca "Entrar ›" | Se decide en fase 2 (nombre único del botón). Si se deja, que sea enlace o botón chico, no compita con el principal. |
| 22 | Ideas por sección | Una | "Mensaje central" repite "Cómo funciona"; franja de datos agrega 3 ideas más | **Sí.** Fase 2 decide qué sale. |
| 23 | Largo de títulos | 2–5 palabras | 2–9 palabras ("Tu próxima venta al Estado ya está publicada.") | **Sí.** Acortar. |
| 24 | Aire entre secciones | 112 px computador / 56 px celular | 128 px / 96 px | Leve. En celular hay demasiado aire: bajar a ~64 px. |
| 25 | Ancho del contenido | 1260 px (o 980 px para texto) | 1200 px | No. |
| 26 | Animación del título | Ninguna | Aparece línea a línea (0,7 s) | **Sí.** Quitar; el protagonista es la demo. |
| 27 | Animaciones que se repiten solas | Video con botón de pausa | Mapa radar (31 elementos girando y encendiéndose cada 7 s) + demo en bucle, sin botón de pausa | **Sí.** Quitar el radar y dar a la demo un botón de pausa. |
| 28 | Duración de transiciones | 0,16–0,32 s | 0,15–0,7 s (algunas de 0,5–0,7 s) | **Sí.** Dejar las de respuesta en ≤0,3 s. |
| 29 | Reducir movimiento | Lo respeta | Lo respeta (ya está en `globals.css`) | No. |
| 30 | Sello "Dato de ejemplo" | — | En computador el ícono queda arriba del texto (se ve roto) | **Sí.** Arreglar (ícono y texto en la misma línea). |

### Resumen en 5 puntos
1. **Letras menos apretadas** en los títulos (hoy −0,045em; Apple −0,015em) y un solo tamaño de título de sección.
2. **Un solo azul y solo para actuar:** sacar el azul del título.
3. **Botones más tranquilos:** texto peso 400, sin flecha, sin crecer al pasar el mouse; secundario como enlace azul con "›".
4. **Una idea por sección** con títulos de 2–5 palabras.
5. **Menos movimiento de fondo:** fuera radar y animación del título; la demo se queda, con botón de pausa.

---

## 3. Evidencia y límites

**Capturas con REA** (`capture_browser_scenario`, Chrome en modo sin ventana, 3 s de espera tras cargar):

| Vista | Evidence ID |
|---|---|
| iPhone · computador | `ev_868b6a038d43056f1dfe6aaa89afff068ddc05e435afbd5f1d6ca0a3565c41a4` |
| AirPods · computador | `ev_c6d6774e6171b885e4dc995cf0e0689fd707d80d480314048f114352a21e7682` |
| iPhone · celular | `ev_dfa68c6723804b75ffef5e380cd11f279118534ea1f6501f3a33d36aa23b0d6b` |
| AirPods · celular | `ev_c2e636cea5ed9f4785dddca0387f70c035853efd8f4fb7bb4d6f984fcb5dde40` |

**Mediciones numéricas:** REA no ejecuta código dentro de la página, así que los tamaños, pesos, colores y transiciones se leyeron con un script aparte (Chrome sin ventana + `getComputedStyle`), sin usar el navegador de la usuaria. Mismo script para Apple y para la portada local.

**Límites:**
- Apple cambia sus páginas seguido; los valores son del 13-11-2026.
- En el celular se simuló el tamaño de pantalla y el navegador de iPhone, no un iPhone real.
- Los porcentajes de color son aproximados (área pintada de los elementos visibles).
- Apple usa su letra SF Pro; Licita Simple usa Inter en Windows/Android. Los valores de tracking se deben adaptar, no copiar tal cual.
- No se midieron las páginas en modo oscuro.
