# Avisos con compras reales Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que cada compra real del rubro llegue por Telegram, que la prueba muestre una compra real y que una cuenta vea "En vivo" por defecto.

**Architecture:** La lógica de qué avisar y con qué texto sigue en funciones puras de `lib/avisos.ts`; el envío con registro previo sigue en `lib/avisos-servidor.ts`. La ruta de prueba reutiliza `analisisParaPerfil` y el formato de aviso. La vista por defecto se decide en `lib/compras.ts`.

**Tech Stack:** Next.js 16, TypeScript, Vitest, Supabase, Telegram Bot API.

**Spec:** `docs/superpowers/specs/2026-12-11-avisos-reales-design.md`

## Global Constraints
- Mensajes de Telegram en texto plano, español chileno, sin jerga.
- El mismo aviso nunca llega dos veces: registrar antes de enviar; si Telegram falla, borrar el registro.
- Límite de avisos sueltos por usuario y corrida: `LIMITE_AVISOS_SUELTOS = 5`. Con 6 o más, un solo resumen con las 5 más convenientes.
- Sin sesión iniciada, la web sigue abriendo en "Ejemplo".
- Camila hace los commits: no ejecutar `git commit`/`git push`; al final se le entrega un comando de una línea.

## Review Focus
- Resumen que falla en Telegram: ninguna de las compras del resumen debe quedar registrada (se reintenta la próxima corrida). → prueba en Task 2.
- Compras ya avisadas mezcladas con nuevas: el resumen cuenta solo las nuevas. → prueba en Task 2.
- Prueba sin compras abiertas hoy: mensaje que lo explica, sin "undefined". → prueba en Task 1 (`mensajePrueba(null, …)`).
- Compra cerrada (`diasAlCierre < 0`): nunca se avisa ni aparece en la prueba. → prueba en Task 1.
- `porQue` vacío: el mensaje no deja una línea en blanco. → prueba en Task 1.

---

### Task 1: Reglas y textos de aviso (`lib/avisos.ts`)

**Files:**
- Modify: `lib/avisos.ts`
- Test: `lib/avisos.test.ts`

**Interfaces:**
- Produces:
  - `comprasParaAvisar(analisis: Analisis[], yaAvisadas: Set<string>): Analisis[]` — abiertas, no avisadas, cualquier etiqueta, ordenadas con `ordenarPorConveniencia`.
  - `comprasParaRecordar(...)` — misma firma; además excluye `etiqueta === "con_calma"`.
  - `mensajeNuevaCompra(a, appUrl)` — agrega `a.porQue` como segunda línea si no está vacío.
  - `mensajeResumen(top: Analisis[], total: number, appUrl: string): string`
  - `mensajePrueba(a: Analisis | null, appUrl: string): string`

- [ ] **Step 1: Ajustar y agregar pruebas**
  - Reemplazar la de `comprasParaAvisar`: lista A (muy_buena), B (buena), E (con_calma), C (ya avisada), D (diasAlCierre -1) → `["A","B","E"]`.
  - `comprasParaRecordar`: agregar F (con_calma, 2 días, avisada) → no aparece.
  - `mensajeNuevaCompra` con `porQue: "Tienes pocos de los productos que piden."` contiene esa frase; con `porQue: ""` no contiene `"\n\n"`.
  - `mensajeResumen(top5, 8, URL)` contiene `"8 compras nuevas"`, los 5 enlaces `/compra/<codigo>`, `"y 3 más"` y `${URL}/hoy`... usar el enlace a la lista principal de la app (ver ruta de "Lo de hoy" en `app/(app)`).
  - `mensajePrueba(a, URL)` empieza con `"Mensaje de prueba"` y contiene `mensajeNuevaCompra(a, URL)`; `mensajePrueba(null, URL)` contiene `"no hay compras"` y no contiene `"undefined"`.
- [ ] **Step 2:** `npx vitest run lib/avisos.test.ts` → FAIL en las nuevas.
- [ ] **Step 3:** Implementar las firmas de arriba.
- [ ] **Step 4:** `npx vitest run lib/avisos.test.ts` → PASS.

### Task 2: Resumen en el envío (`lib/avisos-servidor.ts`)

**Files:**
- Modify: `lib/avisos-servidor.ts` (`enviarAvisosNuevas`)
- Test: `lib/avisos-servidor.test.ts`

**Interfaces:**
- Consumes: `comprasParaAvisar`, `mensajeNuevaCompra`, `mensajeResumen` (Task 1).
- Produces: `export const LIMITE_AVISOS_SUELTOS = 5`; `enviarAvisosNuevas` sigue devolviendo mensajes enviados.

Algoritmo: por usuario, registrar cada candidata (`registrarAviso`) y quedarse con las que eran nuevas. Si son ≤5, enviar una por una con rollback individual (comportamiento actual). Si son >5, enviar un solo `mensajeResumen(nuevas.slice(0,5), nuevas.length, appUrl)`; si falla, `borrarAviso` de todas.

- [ ] **Step 1: Pruebas**
  - Ajustar "avisa una vez a cada conectado": ahora la "buena" también se avisa → 4 mensajes.
  - "con 6 compras nuevas manda un solo resumen": 6 analisis → `enviarAvisosNuevas` = 1, texto contiene `"6 compras nuevas"`; segunda corrida = 0.
  - "si el resumen falla, se reintenta todo": chat en `falla` → 0; limpiar falla → 1.
  - "el resumen cuenta solo las nuevas": 3 ya registradas + 6 nuevas → texto contiene `"6 compras nuevas"`.
  - "recordatorio ignora Con calma": avisada con_calma a 2 días → 0.
- [ ] **Step 2:** `npx vitest run lib/avisos-servidor.test.ts` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npx vitest run lib/avisos-servidor.test.ts` → PASS.

### Task 3: Mensaje de prueba real (`app/api/telegram/prueba/route.ts`)

**Files:**
- Modify: `app/api/telegram/prueba/route.ts`, texto de éxito en `components/avisos-telegram.tsx` si hace falta.

**Interfaces:**
- Consumes: `analisisParaPerfil({ rubro, comunas })` (exportada en `lib/avisos-servidor.ts`), `ordenarPorConveniencia`, `comprasParaAvisar(…, new Set())`, `mensajePrueba` (Task 1).

- [ ] **Step 1:** Leer `rubro, comunas, telegram_chat_id` del perfil; si `analisisParaPerfil` lanza error, usar `null`. Enviar `mensajePrueba(primera ?? null, APP_URL)`. No registrar aviso.
- [ ] **Step 2:** `npx tsc --noEmit` → sin errores.

### Task 4: "En vivo" por defecto con cuenta (`lib/compras.ts`)

**Files:**
- Modify: `lib/compras.ts` (`vistaGuardada`)

- [ ] **Step 1:** Con cookie `vista`: respetarla. Sin cookie: `"vivo"` si `usuarioActual()` no es null, si no `"ejemplo"`. Revisar otros usos de la cookie (`grep -rn vistaGuardada`) para que el selector muestre la opción correcta.
- [ ] **Step 2:** `npx tsc --noEmit`, `npm test`, `npm run lint` → todo OK.
- [ ] **Step 3:** Entregar a Camila el comando de commit de una línea (mensaje ≤50 caracteres).
