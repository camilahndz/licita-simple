---
target: app/(publico)/page.tsx
total_score: 23
max_score: 36
na_heuristics: 7
p0_count: 0
p1_count: 3
target_identity: "file:D:\\Desktop\\proyecto-od\\app\\(publico)\\page.tsx"
target_fingerprint: "sha256:8e6a139fa4123b9a82acc26441cf138d10703b74b7952ede47f32f7a3f8e13b0"
target_path: "D:\\Desktop\\proyecto-od\\app\\(publico)\\page.tsx"
timestamp: 2026-11-14T00-51-04Z
slug: app-publico-page-tsx
---
Method: dual-agent (A: revisión de diseño · B: detector + navegador)

## Puntaje de salud del diseño (Nielsen)
| # | Heurística | Puntaje | Problema principal |
|---|---|---|---|
| 1 | Estado del sistema | 3 | La barra de pasos muestra el avance de la demo, pero no se puede pausar |
| 2 | Lenguaje del usuario | 2 | "aviso", "Cruza", "Compra Ágil", "panel", "demo", "al Estado" |
| 3 | Control del usuario | 2 | La demo se repite sola, sin pausa; los pasos no se pueden tocar |
| 4 | Consistencia | 2 | 3 nombres de botón para un mismo destino; "Tres pasos" vs demo de 4; botón "Descargar en PDF" falso; fotos que se agrandan pero no son enlaces |
| 5 | Prevención de errores | 3 | Sin formularios; el botón falso invita a tocarlo |
| 6 | Reconocer en vez de recordar | 3 | Los trozos reales de la app ayudan; "Compra Ágil" nunca se explica |
| 7 | Flexibilidad | n/a | Página de un solo camino |
| 8 | Estética y minimalismo | 2 | Mensaje central, franja de datos, radar y chip flotante sobran |
| 9 | Recuperación de errores | 3 | `<Foto>` tiene respaldo sin internet |
| 10 | Ayuda | 3 | Preguntas existen, pero no responden lo que de verdad pregunta un dueño |
| **Total** | | **23/36** | **Aceptable (64 %)** |

## Veredicto de especificidad
Solo la mitad derecha del inicio (la demo) y los trozos de "Cómo funciona" son propios del producto. El resto es el molde típico de landing de software: título enorme con segunda línea azul, franja de 3 datos, manifiesto en 2 columnas con flechas, 3 tarjetas, tarjeta punteada "pronto", preguntas y franja oscura. El radar es la idea más propia, pero casi no se lee.

Detector: CLI 0 hallazgos. En el navegador: interlineado apretado en el título de la demo (falso positivo parcial), tarjeta dentro de tarjeta en la demo (falso positivo: es un documento dentro de un celular simulado), zoom al pasar el mouse en las 3 fotos de rubros (válido: las tarjetas no son enlaces).

## Problemas prioritarios
- [P1] El título no dice qué es ni para quién. "Aviso" suena a aviso clasificado.
- [P1] Demasiado movimiento a la vez (demo + radar + título) y la demo no tiene pausa (WCAG 2.2.2). El radar sigue animándose fuera de pantalla. Hueco blanco de ~180 px en la demo en el paso "Cruza".
- [P1] El medio repite: "Mensaje central" repite "Cómo funciona" y le habla al jurado (compara con apps de alertas), no al dueño.
- [P2] 3 nombres de botón ("Entrar", "Ir a mi panel", "Probar la demo") al mismo destino; botón del encabezado de 40 px (<44 px).
- [P2] Sello "Dato de ejemplo" roto en computador (`lg:block` pisa `inline-flex`, page.tsx:78) y encima de nombres del radar en celular.

## Personas
- Jordan (primera vez): "aviso" = aviso clasificado; ¿"Entrar" pide cuenta?; "Cruza" ¿qué con qué?; "Muy buena" sin frase que lo explique.
- Casey (celular, apurada): sin menú en celular; llega a la demo a mitad del bucle y se pierde los 2,4 s del monto; etiquetas de pasos de 12 px en gris claro.
- Riley (prueba bordes): aria-label en un div sin rol; escenas cambian sin anunciarse; pasos de "Cómo funciona" desalineados.
- Don Tito (ferretería en Ovalle): busca "Ovalle" y no lo encuentra; ¿qué tiene que subir?; ¿cuesta?; ¿debe estar inscrito en Mercado Público?

## Observaciones menores
"10 % más barato que el Estado" es ambiguo; "a la" queda colgando al final de la línea 1 del título; el aviso de prototipo cierra las Preguntas (final desanimado).
