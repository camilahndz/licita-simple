# Licita Simple, producto final. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (recomendado aquí) o superpowers:subagent-driven-development para implementar este plan tarea por tarea. Los pasos usan checkbox (`- [ ]`) para seguir el avance.

**Goal:** Terminar Licita Simple tal como lo prometió el anteproyecto: búsqueda automática cada 6 horas, aviso por Telegram, cuentas y documentos guardados en Supabase con aviso de vencimiento y bloqueo de cotización, y medición de uso con PostHog.

**Architecture:** La app sigue siendo Next.js 16 en Vercel. GitHub Actions llama cada 6 horas a la ruta de búsqueda que ya existe. Supabase guarda cuentas, perfiles, documentos, avisos enviados y el registro de corridas. Telegram recibe los avisos desde el servidor. PostHog registra el uso desde el navegador. El modo demo sin cuenta sigue funcionando igual que hoy, porque la presentación no puede fallar.

**Tech Stack:** Next.js 16 (App Router), TypeScript, Tailwind 4, shadcn/ui, Vercel Blob (ya existe), `@supabase/supabase-js` + `@supabase/ssr`, `posthog-js`, API de bots de Telegram (fetch directo, sin librería), GitHub Actions, `vitest` para pruebas.

**Spec:** la sección "0. Diseño" de este mismo archivo.

---

## 0. Diseño (lo que se decidió con Camila el 10-dic-2026)

**Para qué.** Dejar el producto funcional terminado y "algo bueno" para la Entrega Final del sábado 12 de diciembre de 2026 (VERIFICADO, planificación del curso actualizada el 1-dic). El informe y la defensa no son parte de este plan.

**Estado de partida (VERIFICADO en el repo, último commit 14-nov-2026 "Busqueda en vivo por tandas... busqueda automatica cada manana").**
- Funciona: landing, onboarding (rubro, comunas, lista de precios), "Lo de hoy" en modo Ejemplo y En vivo con la API real de Mercado Público (15 municipios), detalle, semáforo de documentos con datos de ejemplo (`data/documentos_demo.json`), borrador de cotización en PDF, etiquetas Muy buena / Buena / Con calma (`lib/analisis.ts`).
- Búsqueda automática: `app/api/cron/buscar/route.ts` protegida con `CRON_SECRET`, llamada por Vercel Cron **una vez al día** en 3 tandas (`vercel.json`, 08:00, 09:00 y 10:00 UTC). El plan gratis de Vercel no permite más frecuencia.
- Sesión simulada con cookie (`lib/perfil.ts`, `app/api/sesion/route.ts`), sin contraseña.
- No existe: Telegram, Supabase, PostHog, pruebas automáticas.

**Enfoque elegido: A, "lo prometido, completo".** Alternativas descartadas: B (sin cuentas nuevas, no cumple Supabase ni PostHog) y C (A más extras, demasiado para una noche).

**Orden de prioridad (si se acaba el tiempo, lo de arriba queda hecho):**
1. Búsqueda cada 6 horas con registro de corridas.
2. Aviso por Telegram de compras "Muy buena" nuevas y recordatorio 2 días antes del cierre.
3. Cuentas y documentos en Supabase, aviso 30 días antes del vencimiento y cotización bloqueada con documento vencido.
4. PostHog.

**Promesas del anteproyecto que el código debe cumplir (textuales del informe V9):**
- KR1.1: "Las compras 'Muy buena' nuevas llegan como aviso al celular el mismo día en que se publican".
- KR2.1: "Cada compra muestra en una tarjeta si el local tiene los productos, si su precio compite y cuántos días quedan" (ya existe).
- KR3.1: "La aplicación avisa 30 días antes de que venza cada documento".
- SMART a: "Revisar los 15 municipios cada 6 horas sin intervención del usuario".
- SMART b: "Avisar el mismo día cada compra 'Muy buena' y recordar el cierre 2 días antes".
- SMART c: "Avisar 30 días antes de cada vencimiento y no generar la cotización con un documento vencido".
- H1: "El mensaje llega con municipio, monto, días al cierre y enlace a la compra".
- H3: "Amarillo si vence en 30 días o menos, rojo si ya venció".

**Decisiones técnicas (llamadas de Claude, Camila puede cambiarlas):**
- Cada 6 horas con **GitHub Actions** (gratis), que llama a la ruta que ya existe. Se borran los cron de `vercel.json` para que no haya dos sistemas.
- Inicio de sesión con **enlace al correo** de Supabase (sin contraseña, igual que hoy). "Probar sin cuenta" sigue usando la cookie y los datos de ejemplo.
- Telegram se conecta con un botón "Conectar Telegram" que abre `t.me/<bot>?start=<código>`. El bot recibe el código por webhook y guarda el `chat_id` en el perfil.
- Los avisos no se repiten: la tabla `avisos` tiene una restricción única por usuario, compra o documento, y tipo.
- Recordatorios y avisos de documentos van **una vez al día a las 09:00 de Chile** (12:00 UTC), para no despertar al dueño de madrugada.
- Sin Supabase configurado (faltan variables) la app compila y funciona en modo demo; solo se esconden "Entrar con correo" y "Conectar Telegram".

**No objetivos:** Compra Ágil, precios de referencia reales, botón "lo tengo", calendario `.ics`, rediseño visual.

**Anti objetivos (sería un fracaso aunque funcione):** que el modo demo se rompa; que un dueño reciba el mismo aviso dos veces; que un secreto (token de Telegram, `service_role` de Supabase, `CRON_SECRET`) llegue al navegador o al repo.

## Global Constraints

- Node y dependencias: las del `package.json` actual; solo se agregan `@supabase/supabase-js`, `@supabase/ssr`, `posthog-js` y, como dev, `vitest`.
- Llamadas a Mercado Público, Telegram y Supabase con `service_role` **solo desde el servidor** (archivos con `import "server-only"`).
- Textos de la app en español de Chile, cero jerga, cada número con una frase que lo explica (principio de `PRODUCT.md`).
- Zona horaria de negocio: `America/Santiago`. Usar `diasHasta` de `lib/fechas.ts` para contar días.
- URL pública: `https://licita-simple.vercel.app`.
- **Git: Claude Code NO hace `git commit` ni `git push`.** En cada paso "Commit" muestra a Camila el comando en una línea, por ejemplo `git add <archivos> && git commit -m "<mensaje de 50 caracteres o menos>"`, y sigue.
- Nunca escribir tokens reales en archivos del repo. Van en `.env.local` (que no se sube) y en Vercel y GitHub como variables secretas.

**Variables de entorno (nombres exactos):**

| Variable | Dónde | Para qué |
|---|---|---|
| `MP_TICKET` | ya existe | API de Mercado Público |
| `CRON_SECRET` | ya existe en Vercel, agregar en GitHub | Proteger `/api/cron/*` |
| `BLOB_READ_WRITE_TOKEN` | ya existe en Vercel | Caché |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel y `.env.local` | Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel y `.env.local` | Supabase en el navegador |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel y `.env.local` (secreta) | Cron y webhook |
| `TELEGRAM_BOT_TOKEN` | Vercel y `.env.local` (secreta) | Enviar mensajes |
| `TELEGRAM_BOT_USERNAME` | Vercel y `.env.local` | Armar el enlace `t.me/...` |
| `TELEGRAM_WEBHOOK_SECRET` | Vercel y `.env.local` (secreta) | Verificar que el webhook viene de Telegram |
| `NEXT_PUBLIC_POSTHOG_KEY` | Vercel y `.env.local` | PostHog |
| `NEXT_PUBLIC_POSTHOG_HOST` | Vercel y `.env.local` | `https://us.i.posthog.com` |
| `APP_URL` | GitHub (secreto) | `https://licita-simple.vercel.app` |

## Review Focus

1. **Cron que corre 4 veces al día sobre las mismas compras:** cada compra "Muy buena" se avisa una sola vez por usuario. Se prueba en Task 1 (`comprasParaAvisar` ignora las ya avisadas) y en Task 5 (la inserción en `avisos` con conflicto no reenvía).
2. **Usuario sin Telegram conectado o que bloqueó al bot:** el cron lo salta o registra el error y sigue con los demás. Se prueba en Task 5 (`enviarAvisos` continúa si `enviarMensaje` devuelve `ok: false`).
3. **Mercado Público caído o con límite:** la corrida queda registrada con error y no se envían avisos de compras que no se revisaron. Se prueba en Task 5.
4. **Documento sin fecha cargada:** se muestra gris "Falta la fecha", no bloquea la cotización y no genera aviso. Se prueba en Task 1 (`estadoDocumento(null)`).
5. **App sin variables de Supabase o PostHog (modo demo, computador de otra integrante):** compila y funciona como hoy. Se prueba en Task 2 (`supabaseConfigurado()` falso) y Task 7 (`npm run build` sin esas variables).

---

## Paso previo (lo hace Camila a mano, unos 20 minutos)

Claude Code no puede crear estas cuentas. Hazlo antes de la Task 2. Si quieres empezar ya, la Task 1 no necesita nada de esto.

- [ ] **Telegram.** Abre Telegram, busca `@BotFather`, escribe `/newbot`, ponle nombre "Licita Simple" y un usuario terminado en `bot` (ej. `LicitaSimpleBot`). Copia el token → `TELEGRAM_BOT_TOKEN`. El usuario sin `@` → `TELEGRAM_BOT_USERNAME`.
- [ ] **Supabase.** Crea cuenta en supabase.com, proyecto nuevo "licita-simple", región São Paulo. En Project Settings → API copia `Project URL`, `anon public` y `service_role`. En Authentication → URL Configuration pon Site URL `https://licita-simple.vercel.app` y agrega en Redirect URLs `https://licita-simple.vercel.app/**` y `http://localhost:3000/**`.
- [ ] **PostHog.** Crea cuenta en posthog.com (región US), proyecto "Licita Simple". Copia el Project API Key.
- [ ] **Secreto del webhook.** Inventa una clave larga sin espacios (o pídele a Claude Code que genere una) → `TELEGRAM_WEBHOOK_SECRET`.
- [ ] **Pega todo** en `.env.local` del proyecto y en Vercel (Settings → Environment Variables, ambiente Production).
- [ ] **GitHub.** En el repo, Settings → Secrets and variables → Actions → New repository secret: `CRON_SECRET` (el mismo de Vercel) y `APP_URL` = `https://licita-simple.vercel.app`.

---

### Task 1: Pruebas y lógica pura de avisos y documentos

**Files:**
- Modify: `package.json` (dev dep `vitest`, script `"test": "vitest run"`)
- Create: `vitest.config.ts` (alias `@` → raíz, igual que `tsconfig.json`)
- Create: `lib/avisos.ts`
- Create: `lib/estado-documento.ts`
- Test: `lib/avisos.test.ts`, `lib/estado-documento.test.ts`

**Interfaces:**
- Consumes: `Analisis`, `Documento` de `lib/tipos.ts`; `NOMBRE_ETIQUETA` de `lib/analisis.ts`.
- Produces:
  - `type EstadoDoc = "vigente" | "por_vencer" | "vencido" | "sin_fecha"`
  - `estadoDocumento(diasRestantes: number | null): EstadoDoc` (null → `sin_fecha`; `< 0` → `vencido`; `<= 30` → `por_vencer`; resto `vigente`)
  - `cotizacionBloqueada(docs: { diasRestantes: number | null }[]): boolean` (true si alguno está `vencido`; `sin_fecha` no bloquea)
  - `comprasParaAvisar(analisis: Analisis[], yaAvisadas: Set<string>): Analisis[]` (etiqueta `muy_buena`, `diasAlCierre >= 0`, código no está en el set)
  - `comprasParaRecordar(analisis: Analisis[], yaRecordadas: Set<string>): Analisis[]` (etiqueta `muy_buena`, `diasAlCierre === 2`, código no está en el set)
  - `documentosParaAvisar(docs: { id: string; diasRestantes: number | null }[], yaAvisados: Set<string>): { id: string; tipo: "doc_30" | "doc_vencido" }[]` (clave del set = `"${id}:${tipo}"`; `doc_30` cuando `0 <= diasRestantes <= 30`; `doc_vencido` cuando `< 0`)
  - `mensajeNuevaCompra(a: Analisis, appUrl: string): string`
  - `mensajeRecordatorio(a: Analisis, appUrl: string): string`
  - `mensajeDocumento(nombre: string, tipo: "doc_30" | "doc_vencido", dias: number, appUrl: string): string`

- [ ] **Step 1: Instalar vitest y escribir las pruebas que fallan**

`npm i -D vitest`. Pruebas con un `Analisis` de ejemplo armado a mano (helper `analisisDePrueba(parcial)` dentro del test).

```ts
// lib/estado-documento.test.ts
expect(estadoDocumento(null)).toBe("sin_fecha");
expect(estadoDocumento(-1)).toBe("vencido");
expect(estadoDocumento(0)).toBe("por_vencer");
expect(estadoDocumento(30)).toBe("por_vencer");
expect(estadoDocumento(31)).toBe("vigente");
expect(cotizacionBloqueada([{ diasRestantes: 10 }, { diasRestantes: -6 }])).toBe(true);
expect(cotizacionBloqueada([{ diasRestantes: null }, { diasRestantes: 50 }])).toBe(false);

// lib/avisos.test.ts
// comprasParaAvisar: de [muy_buena "A", buena "B", muy_buena "C" ya avisada, muy_buena "D" con diasAlCierre -1] devuelve solo "A"
// comprasParaRecordar: de [muy_buena diasAlCierre 2 "A", muy_buena 3 "B", muy_buena 2 "C" ya recordada] devuelve solo "A"
// documentosParaAvisar: [{id:"tgr",dias:9},{id:"f30",dias:-6},{id:"vig",dias:142},{id:"x",dias:null}], set {"tgr:doc_30"} → [{id:"f30",tipo:"doc_vencido"}]
// mensajeNuevaCompra: contiene la comuna, el monto con formato chileno (clpCorto de lib/formato.ts), "Cierra en N días" y `${appUrl}/compra/${codigo}`
// mensajeRecordatorio: contiene "cierra en 2 días" y el enlace
// mensajeDocumento("certificado F30","doc_vencido",-6,url): contiene "venció" y `${url}/documentos`
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `npm test`
Expected: FAIL, "Cannot find module './avisos'" y "./estado-documento".

- [ ] **Step 3: Implementar `lib/estado-documento.ts` y `lib/avisos.ts` con las firmas de Interfaces**

Mensajes en texto plano para Telegram (sin Markdown, para no romperse con caracteres raros). Si ya existe lógica de estado en `lib/datos.ts` (`cargarDocumentos`), hacer que use `estadoDocumento` para no tener dos reglas.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npm test`
Expected: PASS, todas las pruebas en verde. Además `npm run build` termina sin errores.

- [ ] **Step 5: Commit (mostrar a Camila, no ejecutar)**

`git add package.json package-lock.json vitest.config.ts lib/avisos.ts lib/estado-documento.ts lib/*.test.ts lib/datos.ts && git commit -m "Logica de avisos y estado de documentos"`

---

### Task 2: Supabase, cuentas con enlace al correo y perfil guardado

**Files:**
- Create: `supabase/001_inicial.sql`
- Create: `lib/supabase/config.ts`, `lib/supabase/servidor.ts`, `lib/supabase/admin.ts`, `lib/supabase/navegador.ts`
- Create: `app/auth/callback/route.ts`
- Modify: `app/(publico)/entrar/page.tsx` (formulario de correo además de "Probar sin cuenta")
- Modify: `lib/perfil.ts` (leer y guardar perfil en Supabase si hay usuario; si no, cookie como hoy)
- Modify: `app/api/perfil/route.ts`, `app/api/sesion/route.ts` (salir también cierra sesión de Supabase)
- Create: `middleware.ts` (refresco de sesión de `@supabase/ssr`, solo si `supabaseConfigurado()`)
- Test: `lib/supabase/config.test.ts`

**Interfaces:**
- Consumes: `Perfil`, `perfilActual`, `COOKIE_PERFIL`, `COOKIE_SESION` de `lib/perfil.ts`.
- Produces:
  - `supabaseConfigurado(): boolean` (true solo si están `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
  - `clienteServidor(): Promise<SupabaseClient>` (con cookies de Next, respeta RLS)
  - `clienteAdmin(): SupabaseClient` (usa `SUPABASE_SERVICE_ROLE_KEY`, `import "server-only"`, solo cron y webhook)
  - `usuarioActual(): Promise<{ id: string; email: string } | null>`
  - `perfilActual()` mantiene su firma actual: devuelve el perfil de Supabase si hay usuario, si no el de la cookie o el de ejemplo.
  - Tablas (SQL exacto en Step 3).

- [ ] **Step 1: Prueba que falla**

```ts
// lib/supabase/config.test.ts
// sin variables → supabaseConfigurado() === false
// con ambas variables (vi.stubEnv) → true
```

- [ ] **Step 2: Correr y ver que falla**. Run: `npm test` · Expected: FAIL, módulo no existe.

- [ ] **Step 3: Escribir `supabase/001_inicial.sql`**

```sql
create table perfiles (
  user_id uuid primary key references auth.users on delete cascade,
  negocio text not null default 'Mi ferretería',
  rubro text not null default 'ferreteria',
  comunas text[] not null default '{}',
  telegram_chat_id bigint,
  telegram_codigo text unique,
  creado timestamptz not null default now()
);
create table documentos (
  user_id uuid references auth.users on delete cascade,
  doc_id text not null,            -- mismos id de data/documentos_demo.json (vigencia, tgr, f30, ...)
  vence date,                      -- null = falta la fecha
  actualizado timestamptz not null default now(),
  primary key (user_id, doc_id)
);
create table avisos (
  id bigserial primary key,
  user_id uuid references auth.users on delete cascade,
  clave text not null,             -- código de compra o "doc_id"
  tipo text not null check (tipo in ('nueva','cierre','doc_30','doc_vencido')),
  enviado timestamptz not null default now(),
  unique (user_id, clave, tipo)
);
create table corridas (
  id bigserial primary key,
  inicio timestamptz not null default now(),
  fin timestamptz,
  origen text not null,            -- 'github' | 'manual'
  revisadas int, pendientes int, avisos_enviados int,
  error text
);
alter table perfiles enable row level security;
alter table documentos enable row level security;
alter table avisos enable row level security;
alter table corridas enable row level security;
create policy "perfil propio" on perfiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documentos propios" on documentos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "avisos propios" on avisos for select using (auth.uid() = user_id);
-- corridas: sin política pública; solo el servidor con service_role escribe y lee.
```

Camila pega este SQL en Supabase → SQL Editor → Run. Claude Code se detiene y le pide que lo haga.

- [ ] **Step 4: Implementar los clientes, el callback y el formulario**

`npm i @supabase/supabase-js @supabase/ssr`. "Entrar con mi correo" llama `signInWithOtp({ email, options: { emailRedirectTo: origin + "/auth/callback" } })` y muestra "Te mandamos un enlace a tu correo". El callback canjea el código (`exchangeCodeForSession`), crea la fila en `perfiles` si no existe copiando el perfil de la cookie, y redirige a `/hoy`. "Probar sin cuenta" sigue igual (cookie `sesion=demo`). Si `supabaseConfigurado()` es falso, el formulario de correo no se muestra.

- [ ] **Step 5: Verificar**

Run: `npm test && npm run build`
Expected: PASS y build sin errores. Prueba manual en `npm run dev`: entrar con el correo de Camila, abrir el enlace, llegar a `/hoy`, ver la fila en la tabla `perfiles` de Supabase. Cerrar sesión y entrar con "Probar sin cuenta": todo igual que antes.

- [ ] **Step 6: Commit (mostrar, no ejecutar)**

`git add supabase lib/supabase app/auth "app/(publico)/entrar" lib/perfil.ts app/api middleware.ts package.json package-lock.json && git commit -m "Cuentas con Supabase y enlace al correo"`

---

### Task 3: Mis documentos guardados, semáforo y cotización bloqueada

**Files:**
- Modify: `lib/datos.ts` (`cargarDocumentos()` usa las fechas del usuario si hay sesión de Supabase; si no, el demo)
- Create: `app/api/documentos/route.ts` (POST `{ doc_id, vence: "YYYY-MM-DD" | null }`, solo con usuario)
- Modify: `app/(app)/documentos/page.tsx` (campo de fecha por documento con usuario; semáforo con `estadoDocumento`, gris "Falta la fecha")
- Modify: `app/(app)/cotizacion/[codigo]/page.tsx` y `components/cotizacion-pdf.tsx` o `components/editor-cotizacion.tsx` (si `cotizacionBloqueada`, botón de PDF deshabilitado y mensaje "Renueva el {nombre_corto} antes de cotizar" con enlace a `/documentos`)
- Test: `lib/datos.test.ts` (solo la combinación de catálogo + fechas)

**Interfaces:**
- Consumes: `estadoDocumento`, `cotizacionBloqueada` (Task 1); `clienteServidor`, `usuarioActual` (Task 2).
- Produces: `combinarDocumentos(catalogo: DocCatalogo[], fechas: { doc_id: string; vence: string | null }[], hoy?: Date): Documento[]` en `lib/datos.ts` (función pura; `Documento.diasRestantes` pasa a `number | null`; si cambia el tipo en `lib/tipos.ts`, ajustar los usos).

- [ ] **Step 1: Prueba que falla**. `combinarDocumentos` con catálogo de 3 documentos y fechas para 2: el tercero sale `sin_fecha` con `diasRestantes: null`; uno con `vence` ayer sale `vencido`.
- [ ] **Step 2: Correr y ver que falla**. Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Implementar** `combinarDocumentos`, la ruta POST (valida `doc_id` contra el catálogo y la fecha con `/^\d{4}-\d{2}-\d{2}$/`, responde 401 sin usuario) y las dos pantallas.
- [ ] **Step 4: Verificar**. Run: `npm test && npm run build` · Expected: PASS. Manual: con cuenta, poner la fecha del F30 en ayer → semáforo rojo y la cotización muestra el bloqueo; cambiarla a dentro de 60 días → verde y se puede descargar el PDF. En modo demo, el F30 de ejemplo sigue vencido y bloquea igual que hoy.
- [ ] **Step 5: Commit (mostrar, no ejecutar)**. `git add lib/datos.ts lib/datos.test.ts lib/tipos.ts app/api/documentos "app/(app)/documentos" "app/(app)/cotizacion" components && git commit -m "Documentos guardados y cotizacion bloqueada"`

---

### Task 4: Telegram, conectar el bot y enviar mensajes

**Files:**
- Create: `lib/telegram.ts`
- Create: `app/api/telegram/webhook/route.ts`
- Create: `app/api/telegram/conectar/route.ts` (GET: genera `telegram_codigo` aleatorio para el usuario y redirige a `https://t.me/${TELEGRAM_BOT_USERNAME}?start=${codigo}`)
- Modify: `app/(app)/mi-negocio/page.tsx` (bloque "Avisos al celular": si no hay `telegram_chat_id`, botón "Conectar Telegram"; si hay, "Telegram conectado" y botón "Enviarme un mensaje de prueba")
- Create: `app/api/telegram/prueba/route.ts` (POST, solo con usuario conectado)
- Test: `lib/telegram.test.ts`

**Interfaces:**
- Consumes: `clienteAdmin`, `clienteServidor`, `usuarioActual` (Task 2).
- Produces:
  - `enviarMensaje(chatId: number, texto: string): Promise<{ ok: boolean; error?: string }>` (POST a `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage` con `{ chat_id, text, disable_web_page_preview: true }`; nunca lanza excepción, devuelve `ok: false`)
  - `codigoDeStart(texto: string): string | null` (de `"/start abc123"` devuelve `"abc123"`; de cualquier otra cosa, null)
  - Webhook: valida el header `x-telegram-bot-api-secret-token` === `TELEGRAM_WEBHOOK_SECRET` (si no, 401); con `/start <código>` busca el perfil con ese `telegram_codigo`, guarda `telegram_chat_id`, borra el código y responde por Telegram "Listo, desde ahora te aviso aquí las compras que te convienen". Siempre responde 200 a Telegram.

- [ ] **Step 1: Pruebas que fallan**. `codigoDeStart("/start abc123") === "abc123"`, `codigoDeStart("hola") === null`, `codigoDeStart("/start") === null`; `enviarMensaje` con `fetch` simulado (`vi.stubGlobal`) que responde `{ ok: false, description: "Forbidden: bot was blocked by the user" }` devuelve `{ ok: false, error: "Forbidden: bot was blocked by the user" }` sin lanzar.
- [ ] **Step 2: Correr y ver que fallan**. Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Implementar** `lib/telegram.ts`, las tres rutas y el bloque en "Mi negocio".
- [ ] **Step 4: Verificar**. Run: `npm test && npm run build` · Expected: PASS.
- [ ] **Step 5: Desplegar y registrar el webhook (Camila hace el push; Claude Code le da el comando)**. después del deploy en Vercel, correr una vez: `curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook?url=https://licita-simple.vercel.app/api/telegram/webhook&secret_token=$TELEGRAM_WEBHOOK_SECRET"` · Expected: `{"ok":true,"result":true,...}`. Manual: en la app con cuenta, "Conectar Telegram" → se abre el bot → "Iniciar" → llega "Listo..." y "Mi negocio" dice "Telegram conectado"; "Enviarme un mensaje de prueba" llega al celular.
- [ ] **Step 6: Commit (mostrar, no ejecutar)**. `git add lib/telegram.ts lib/telegram.test.ts app/api/telegram "app/(app)/mi-negocio" && git commit -m "Bot de Telegram conectado"`

---

### Task 5: Búsqueda cada 6 horas, registro de corridas y avisos

**Files:**
- Create: `.github/workflows/buscar.yml`
- Modify: `vercel.json` (quitar los 3 `crons`; dejar el archivo con solo `$schema` o borrarlo si queda vacío)
- Modify: `app/api/cron/buscar/route.ts` (registrar corrida en `corridas` y, al final, llamar `enviarAvisosNuevas()`)
- Create: `app/api/cron/recordatorios/route.ts` (misma protección con `CRON_SECRET`; llama `enviarRecordatoriosYDocumentos()`)
- Create: `lib/avisos-servidor.ts` (`import "server-only"`)
- Test: `lib/avisos-servidor.test.ts` (con Supabase y Telegram simulados)

**Interfaces:**
- Consumes: `comprasParaAvisar`, `comprasParaRecordar`, `documentosParaAvisar`, `mensaje*` (Task 1); `clienteAdmin` (Task 2); `combinarDocumentos` (Task 3); `enviarMensaje` (Task 4); `comprasRealesGuardadas` de `lib/mercadopublico.ts`, `analizar` de `lib/analisis.ts`, `cargarListaPrecios` y `cargarPreciosReferencia` de `lib/datos.ts`.
- Produces:
  - `analisisParaPerfil(perfil: { rubro: RubroId; comunas: string[] }): Promise<Analisis[]>` (compras reales guardadas del rubro, filtradas por las comunas del perfil, analizadas con la lista del rubro)
  - `enviarAvisosNuevas(): Promise<number>` (por cada perfil con `telegram_chat_id`: calcula `comprasParaAvisar` contra los `avisos` tipo `nueva` ya guardados, inserta en `avisos` **antes** de enviar con `on conflict do nothing` y solo envía si la fila se insertó; devuelve cuántos mensajes salieron; un error con un usuario no detiene a los demás)
  - `enviarRecordatoriosYDocumentos(): Promise<number>` (igual, con `comprasParaRecordar` tipo `cierre` y `documentosParaAvisar` tipos `doc_30` y `doc_vencido`)
  - `registrarCorrida(origen: "github" | "manual"): Promise<(r: { revisadas?: number; pendientes?: number; avisos?: number; error?: string }) => Promise<void>>` (inserta al inicio, la función devuelta completa `fin` y los números; si Supabase no está configurado no hace nada)

- [ ] **Step 1: Pruebas que fallan**
  - `enviarAvisosNuevas` con 2 perfiles conectados y 1 compra "Muy buena": se envían 2 mensajes; al correrla de nuevo con la misma compra se envían 0.
  - Si `enviarMensaje` devuelve `ok: false` para el primer perfil, el segundo igual recibe su mensaje.
  - Perfil sin `telegram_chat_id` no recibe nada.
  - `enviarRecordatoriosYDocumentos` con un documento a 30 días y otro vencido envía 2 mensajes la primera vez y 0 la segunda.
- [ ] **Step 2: Correr y ver que fallan**. Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Implementar** `lib/avisos-servidor.ts` y modificar las dos rutas. En `/api/cron/buscar`: si la búsqueda lanza error, se registra el error en la corrida y **no** se llaman avisos. El parámetro `?tanda=` que ya usa la ruta se mantiene.
- [ ] **Step 4: Escribir `.github/workflows/buscar.yml`**

```yaml
name: Buscar compras
on:
  schedule:
    - cron: "0 */6 * * *"   # cada 6 horas (UTC)
    - cron: "0 12 * * *"    # 09:00 Chile, recordatorios y documentos
  workflow_dispatch: {}
jobs:
  buscar:
    if: github.event.schedule != '0 12 * * *'
    runs-on: ubuntu-latest
    steps:
      - name: Tres tandas de búsqueda
        run: |
          for t in 1 2 3; do
            curl -fsS -m 300 -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" "${{ secrets.APP_URL }}/api/cron/buscar?tanda=$t&origen=github"
            sleep 20
          done
  recordatorios:
    if: github.event.schedule == '0 12 * * *' || github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -m 300 -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" "${{ secrets.APP_URL }}/api/cron/recordatorios"
```

- [ ] **Step 5: Verificar**. Run: `npm test && npm run build` · Expected: PASS. Después del push de Camila: en GitHub → Actions → "Buscar compras" → Run workflow. Expected: los dos jobs en verde, una fila nueva en `corridas` con `fin` y números, y si hay alguna "Muy buena" nueva llega el mensaje con municipio, monto, días al cierre y enlace.
- [ ] **Step 6: Commit (mostrar, no ejecutar)**. `git add .github vercel.json app/api/cron lib/avisos-servidor.ts lib/avisos-servidor.test.ts && git commit -m "Busqueda cada 6 horas y avisos por Telegram"`

---

### Task 6: PostHog para medir el uso

**Files:**
- Create: `components/posthog-proveedor.tsx` (`"use client"`; inicia `posthog-js` solo si existe `NEXT_PUBLIC_POSTHOG_KEY`; `capture_pageview: true`)
- Modify: `app/layout.tsx` (envolver con el proveedor)
- Create: `lib/medir.ts` (`medir(evento: Evento, props?: Record<string, string | number>): void`, no hace nada si PostHog no está iniciado)
- Modify: donde ocurre cada evento (ver lista)
- Test: `lib/medir.test.ts`

**Interfaces:**
- Produces: `type Evento = "compra_abierta" | "cotizacion_descargada" | "documento_actualizado" | "telegram_conectado" | "busqueda_manual"`; `medir()`. Con usuario de Supabase, `posthog.identify(user.id)`; sin cuenta, anónimo.
- Dónde se mide: `compra_abierta` en el detalle de compra (`codigo`, `etiqueta`); `cotizacion_descargada` en el botón de PDF; `documento_actualizado` al guardar una fecha; `telegram_conectado` al ver "Telegram conectado" por primera vez; `busqueda_manual` en `components/buscar-ahora.tsx`.

- [ ] **Step 1: Prueba que falla**. sin la variable, `medir("compra_abierta")` no lanza y no llama a `posthog.capture` (módulo simulado).
- [ ] **Step 2: Correr y ver que falla**. Run: `npm test` · Expected: FAIL.
- [ ] **Step 3: Implementar** proveedor, `medir` y las 5 llamadas.
- [ ] **Step 4: Verificar**. Run: `npm test && npm run build` · Expected: PASS. Manual: abrir la app, entrar a una compra y descargar una cotización; en PostHog → Activity aparecen `$pageview`, `compra_abierta` y `cotizacion_descargada` en menos de 2 minutos.
- [ ] **Step 5: Commit (mostrar, no ejecutar)**. `git add components/posthog-proveedor.tsx app/layout.tsx lib/medir.ts lib/medir.test.ts components app && git commit -m "Medicion de uso con PostHog"`

---

### Task 7: Revisión final en producción y documentación

**Files:**
- Modify: `README.md`, `PRODUCT.md` (qué funciona ahora, variables de entorno, cómo conectar Telegram, que la búsqueda es cada 6 horas con GitHub Actions)
- Create: `capturas-final/` (capturas de Lo de hoy, Mis documentos con semáforo, cotización bloqueada, mensaje de Telegram en el celular, corrida en Supabase y eventos en PostHog)

- [ ] **Step 1: Build sin servicios**. Run: con `.env.local` renombrado temporalmente, `npm run build && npm test` · Expected: PASS, y en `npm run dev` "Probar sin cuenta" muestra Lo de hoy, Detalle, Documentos y Cotización como antes. Devolver `.env.local` a su nombre.
- [ ] **Step 2: Recorrido completo en `https://licita-simple.vercel.app`** con la cuenta de Camila. Expected, todo a la vez:
  - entra con el enlace del correo;
  - Mi negocio dice "Telegram conectado";
  - un documento vencido bloquea la cotización y otro a 25 días sale amarillo;
  - "Run workflow" en GitHub deja una corrida en Supabase;
  - llega al menos un mensaje de prueba o de compra al celular;
  - los eventos aparecen en PostHog.
- [ ] **Step 3: Revisar secretos**. Run: `git grep -nE "(bot[0-9]{6,}:|service_role|eyJhbGci)" -- . ':!package-lock.json'` · Expected: sin resultados.
- [ ] **Step 4: Actualizar README y PRODUCT, y guardar capturas.**
- [ ] **Step 5: Commit (mostrar, no ejecutar)**. `git add README.md PRODUCT.md capturas-final && git commit -m "Docs y capturas del producto final"`

---

## Prompt de arranque para Claude Code

Abre Claude Code en `D:\Desktop\proyecto-od`, copia este archivo a `docs/superpowers/plans/2026-12-10-licita-simple-producto-final.md` y pega esto:

```
Lee docs/superpowers/plans/2026-12-10-licita-simple-producto-final.md completo y ejecútalo con la skill superpowers:executing-plans, tarea por tarea y en orden (Task 1 a Task 7).
Reglas:
- No hagas git commit ni git push. En cada paso "Commit" muéstrame el comando en una línea y sigue.
- Cuando un paso necesite algo que solo yo puedo hacer (crear cuentas, pegar el SQL en Supabase, hacer push, registrar el webhook, probar en el celular), detente y dime exactamente qué hacer, con los pasos numerados.
- Si una tarea no se puede terminar, no inventes que funciona: dime qué falló y qué propones.
- Explícame cada término técnico la primera vez que aparezca, en una línea.
- Al terminar cada tarea, dime en 3 líneas qué quedó funcionando y cómo lo pruebo yo.
Empieza por la Task 1, que no necesita cuentas nuevas. Mientras tanto yo hago el "Paso previo".
```

Las tareas dependen unas de otras en orden (la 4 y la 5 usan las cuentas de la 2). Si se acaba el tiempo, lo mínimo que deja el producto funcionando es Task 1, 2, 4 y 5 (búsqueda cada 6 horas y avisos por Telegram). La 3, la 6 y la 7 pueden quedar para después.
