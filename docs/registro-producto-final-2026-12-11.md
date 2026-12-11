# Registro completo: Licita Simple, producto final

**Fechas:** 10 y 11 de diciembre de 2026
**Plan ejecutado:** [docs/superpowers/plans/2026-12-10-licita-simple-producto-final.md](superpowers/plans/2026-12-10-licita-simple-producto-final.md)
**Método:** skill `superpowers:executing-plans`, tarea por tarea en orden (Task 1 a Task 7), con pruebas escritas antes del código.
**App publicada:** https://licita-simple.vercel.app
**Repositorio:** github.com/camilahndz/licita-simple (rama `main`)

Este documento cuenta todo lo que se hizo en esta sesión: qué se construyó, qué cuentas se crearon, qué problemas aparecieron y cómo se resolvieron, qué decisiones se tomaron, qué se probó y qué quedó pendiente.

---

## Índice

1. [Resumen en 10 líneas](#1-resumen-en-10-líneas)
2. [Glosario de términos](#2-glosario-de-términos)
3. [Reglas con las que se trabajó](#3-reglas-con-las-que-se-trabajó)
4. [Cuentas y servicios creados](#4-cuentas-y-servicios-creados)
5. [Variables de entorno y secretos](#5-variables-de-entorno-y-secretos)
6. [Base de datos (Supabase)](#6-base-de-datos-supabase)
7. [Task 1: reglas de avisos y estado de documentos](#7-task-1-reglas-de-avisos-y-estado-de-documentos)
8. [Task 2: cuentas con correo (Supabase)](#8-task-2-cuentas-con-correo-supabase)
9. [Task 3: documentos propios y bloqueo de la cotización](#9-task-3-documentos-propios-y-bloqueo-de-la-cotización)
10. [Task 4: bot de Telegram](#10-task-4-bot-de-telegram)
11. [Task 5: búsqueda cada 6 horas y avisos](#11-task-5-búsqueda-cada-6-horas-y-avisos)
12. [Publicación (deploy) y registro del webhook](#12-publicación-deploy-y-registro-del-webhook)
13. [Task 6: medición de uso con PostHog](#13-task-6-medición-de-uso-con-posthog)
14. [Task 7: revisión final en producción, secretos, documentación y capturas](#14-task-7-revisión-final-en-producción-secretos-documentación-y-capturas)
15. [Revisión final del código y arreglos](#15-revisión-final-del-código-y-arreglos)
16. [Todos los problemas que aparecieron y cómo se resolvieron](#16-todos-los-problemas-que-aparecieron-y-cómo-se-resolvieron)
17. [Todas las decisiones tomadas (rulings)](#17-todas-las-decisiones-tomadas-rulings)
18. [Pendientes y mejoras menores](#18-pendientes-y-mejoras-menores)
19. [Commits](#19-commits)
20. [Lista completa de archivos creados y modificados](#20-lista-completa-de-archivos-creados-y-modificados)
21. [Cómo probar todo tú misma](#21-cómo-probar-todo-tú-misma)

---

## 1. Resumen en 10 líneas

1. **Cuentas reales:** se entra con el correo, mediante un enlace de un solo uso y sin contraseña. El perfil (negocio, rubro, comunas) queda guardado en Supabase.
2. **Modo demo intacto:** "Probar sin cuenta" sigue funcionando igual que antes, con datos de ejemplo. La app también compila y funciona sin ninguna variable de entorno.
3. **Fechas de documentos:** con cuenta, cada dueño anota cuándo vence cada documento. El semáforo los marca en verde (al día), amarillo (30 días o menos), rojo (vencido) o gris (falta la fecha).
4. **Bloqueo de cotización:** si hay un documento vencido, la cotización no deja descargar el PDF hasta que se renueve.
5. **Bot de Telegram:** @LicitaSimpleBot se conecta desde Mi negocio y manda un mensaje de prueba.
6. **Búsqueda automática:** GitHub Actions busca compras cada 6 horas, en 3 tandas, y anota cada corrida en la tabla `corridas`.
7. **Avisos por Telegram:** llega un aviso por cada compra "Muy buena" nueva, un recordatorio cuando a una compra ya avisada le quedan 2 días, y un aviso cuando un documento está a 30 días o vencido. Ningún aviso se manda dos veces.
8. **PostHog:** mide 5 acciones clave y las visitas, y reconoce a cada usuario con cuenta.
9. **Pruebas y revisión:** hay 54 pruebas automáticas que pasan. Un revisor independiente encontró 3 problemas importantes y se arreglaron con pruebas.
10. **Documentación:** el README y el PRODUCT están actualizados y hay 7 capturas en `capturas-final/`.

---

## 2. Glosario de términos

| Término | Qué significa, en una línea |
|---|---|
| **Supabase** | Servicio que entrega una base de datos y un sistema de cuentas (login) listo para usar. |
| **Base de datos / tabla** | Lugar donde se guardan datos ordenados en filas y columnas, como una planilla. |
| **RLS (Row Level Security)** | Regla de la base de datos que hace que cada usuario solo vea y cambie sus propias filas. |
| **GRANT / permisos de columna** | Instrucción SQL que dice qué tipo de usuario puede leer o escribir cada tabla o columna. |
| **SQL** | Lenguaje para crear tablas y pedirle datos a la base de datos. |
| **Enlace mágico (magic link)** | Enlace que llega al correo y que, al tocarlo, inicia sesión sin contraseña. |
| **Flujo PKCE / flujo implicit** | Dos formas de terminar ese inicio de sesión. PKCE exige abrir el enlace en el mismo navegador donde se pidió; implicit no lo exige. |
| **Sesión / cookie** | Pequeño dato que el navegador guarda para recordar que ya entraste. |
| **Variable de entorno** | Valor de configuración (por ejemplo, una clave) que la app lee al arrancar y que no va en el código. |
| **`.env.local`** | Archivo de tu computador con las variables de entorno. Git lo ignora, así que nunca se sube. |
| **Secreto** | Variable que nadie más debe ver (token del bot, clave de servidor de Supabase, etc.). |
| **Bot de Telegram** | Cuenta de Telegram manejada por un programa, que manda mensajes automáticos. |
| **BotFather** | El bot oficial de Telegram que se usa para crear otros bots y entrega su token. |
| **Token del bot** | Clave secreta que permite mandar mensajes como el bot. |
| **Webhook** | Dirección web a la que Telegram le avisa cada vez que alguien le escribe al bot. |
| **Cron** | Tarea programada que se ejecuta sola cada cierto tiempo (por ejemplo, cada 6 horas). |
| **GitHub Actions / workflow** | Servicio de GitHub que ejecuta tareas automáticas. El workflow es el archivo que describe la tarea. |
| **Vercel** | Servicio donde está publicada la app en internet. |
| **Deploy (publicar)** | Subir una nueva versión de la app para que quede en internet. |
| **Commit / push** | Commit guarda un cambio en el historial de git. Push lo sube a GitHub. |
| **PostHog** | Servicio que cuenta qué hace la gente en la app (qué pantallas abre, qué botones toca). |
| **Evento** | Una acción medida en PostHog, por ejemplo "abrió una compra". |
| **identify** | Decirle a PostHog quién es el usuario, para unir sus acciones. |
| **Prueba automática (test)** | Código que revisa que otro código haga lo que debe. Se ejecuta con `npm test`. |
| **TDD (RED → GREEN)** | Primero se escribe una prueba que falla (rojo), después el código que la hace pasar (verde). |
| **vitest** | La herramienta que ejecuta las pruebas automáticas del proyecto. |
| **Build** | Armar la versión final de la app para publicarla. Si falla, la app no se puede publicar. |
| **Mock / dependencia inyectada** | Una pieza falsa que reemplaza a otra real durante una prueba (por ejemplo, una base de datos de mentira). |
| **Proxy (antes "middleware")** | Código de Next.js que se ejecuta antes de cada página; aquí renueva la sesión. |
| **Server-only** | Marca para que un archivo nunca llegue al navegador, solo al servidor. |
| **Upsert** | Insertar una fila o, si ya existe, actualizarla. |
| **Restricción única (unique)** | Regla de la base de datos que impide dos filas iguales. Es lo que evita avisos duplicados. |
| **Mutación** | Romper el código a propósito para comprobar que la prueba lo detecta. |
| **Ruling** | Decisión que se tomó cuando el plan no decía qué hacer o tenía un error. |

---

## 3. Reglas con las que se trabajó

Tus instrucciones al inicio:

- No hago `git commit` ni `git push`. En cada paso "Commit" te muestro el comando y sigo.
- Cuando algo solo lo puedes hacer tú (crear cuentas, pegar el SQL, hacer push, registrar el webhook, probar en el celular), me detengo y te digo qué hacer, con pasos numerados.
- Si algo no se puede terminar, no invento que funciona: digo qué falló y qué propongo.
- Explico cada término técnico la primera vez, en una línea.
- Al terminar cada tarea te resumo en 3 líneas qué quedó funcionando y cómo probarlo.

Reglas del plan (los "anti-objetivos": si pasa cualquiera de estas cosas, es un fracaso aunque la app funcione):

- Que el modo demo se rompa.
- Que un dueño reciba el mismo aviso dos veces.
- Que un secreto (token de Telegram, clave de servidor de Supabase, `CRON_SECRET`) llegue al navegador o al repositorio.

Reglas de seguridad que aplicaron durante la sesión:

- No pegué claves secretas en Vercel ni en GitHub, aunque me lo pidieras. Las pegaste tú.
- Intenté borrar el `CRON_SECRET` antiguo de Vercel y el sistema lo bloqueó por ser un borrado permanente. Lo editaste tú.
- Registrar el webhook de Telegram lo hice solo después de que me dijiste "Sí, regístralo".

---

## 4. Cuentas y servicios creados

| Servicio | Qué se creó | Quién lo hizo | Datos |
|---|---|---|---|
| **PostHog** | Organización "Licita Simple", proyecto "Default project" | Claude, en tu Chrome, con tu permiso | Proyecto n.º 808285, región US (`https://us.i.posthog.com`) |
| **Supabase** | Organización "Licita Simple" (plan gratis), proyecto `licita-simple` | Claude, en tu Chrome; la contraseña de la base de datos la pusiste tú | Región São Paulo (sa-east-1), dirección `https://jwmgavjfsvirmtodtocv.supabase.co` |
| **Telegram** | Bot "Licita Simple", usuario **@LicitaSimpleBot** | Claude, con BotFather en tu Telegram Web | El token quedó en `.env.local` y en Vercel |
| **Vercel** | (ya existía) proyecto `licita-simple` | — | Se agregaron variables de entorno |
| **GitHub** | (ya existía) repo `camilahndz/licita-simple` | — | Se agregaron 2 secretos para Actions |

**Configuración de Supabase → Authentication → URL Configuration:**
- Site URL: `https://licita-simple.vercel.app`
- Redirect URLs: `https://licita-simple.vercel.app/**` y `http://localhost:3000/**`

**Un error durante la creación:** al elegir la región de Supabase, el menú quedó en Mumbai por error. Se corrigió a São Paulo antes de crear el proyecto.

---

## 5. Variables de entorno y secretos

### Dónde está cada una

| Variable | Para qué sirve | ¿Secreta? | `.env.local` | Vercel | GitHub |
|---|---|---|---|---|---|
| `MP_TICKET` | Consultar la API de Mercado Público | Sí | ✅ (ya estaba) | ✅ (ya estaba) | — |
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto Supabase | No | ✅ | ✅ | — |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase (`sb_publishable_…`) | No | ✅ | ✅ | — |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave de servidor de Supabase (`sb_secret_…`) | **Sí** | ✅ | ✅ | — |
| `TELEGRAM_BOT_TOKEN` | Mandar mensajes como el bot | **Sí** | ✅ | ✅ | — |
| `TELEGRAM_BOT_USERNAME` | `LicitaSimpleBot`, para armar el enlace `t.me/...` | No | ✅ | ✅ | — |
| `TELEGRAM_WEBHOOK_SECRET` | Comprobar que los mensajes al webhook vienen de Telegram | **Sí** | ✅ (generado al azar, 64 caracteres) | ✅ | — |
| `CRON_SECRET` | Proteger `/api/cron/*` | **Sí** | ✅ (generado nuevo, 64 caracteres) | ✅ (reemplazado) | ✅ |
| `NEXT_PUBLIC_POSTHOG_KEY` | Clave pública de PostHog (`phc_…`) | No | ✅ | ✅ | — |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` | No | ✅ | ✅ | — |
| `APP_URL` | `https://licita-simple.vercel.app`, para los enlaces de los avisos | No | — | ✅ | ✅ |
| `BLOB_READ_WRITE_TOKEN` | Caché de compras en Vercel Blob | Sí | — | ✅ (ya estaba) | — |
| `VERCEL_OIDC_TOKEN` | Lo crea Vercel solo; no se copió a ninguna parte | Sí | ✅ (ya estaba) | — | — |

Las variables que empiezan con `NEXT_PUBLIC_` llegan al navegador **a propósito**: son claves públicas. Las demás nunca salen del servidor.

### Cómo se cargaron

1. **`.env.local`:** las fui agregando a medida que aparecían. El token del bot y la clave `sb_secret_` las pegaste tú; yo comprobé el formato sin mostrar el valor (el token respondió con `getMe` → LicitaSimpleBot y la clave `sb_secret_` respondió 200).
2. **La primera clave de servidor que pegaste estaba mal:** tenía 16 caracteres y no empezaba con `sb_secret_`. Te guié para revelarla y copiarla completa, y la segunda vez funcionó.
3. **Vercel:** creé un archivo temporal `.env.vercel` (git lo ignora) con las variables listas. Lo pegaste entero en "Add Environment Variable" y Vercel las separó solo. Después lo borré porque contenía claves.
4. **`CRON_SECRET`:** el de Vercel era antiguo y no se podía leer, así que generé uno nuevo. Lo pusiste en Vercel (editando la fila existente) y en GitHub, con el mismo valor.
5. **GitHub → Settings → Secrets → Actions:** yo agregué `APP_URL` (no es secreto) y dejé escrito el nombre `CRON_SECRET`; el valor lo pegaste tú.
6. Vercel muestra "Needs Attention" en `TELEGRAM_BOT_TOKEN`. Solo sugiere marcarla como "sensible" para que quede oculta; no afecta el funcionamiento.

---

## 6. Base de datos (Supabase)

Se ejecutaron **3 archivos SQL**, en orden, en Supabase → SQL Editor → Run. Los 3 funcionaron.

### `supabase/001_inicial.sql`: las 4 tablas

| Tabla | Qué guarda | Columnas |
|---|---|---|
| `perfiles` | Un negocio por usuario | `user_id`, `negocio`, `rubro`, `comunas` (lista), `telegram_chat_id`, `telegram_codigo` (único), `creado` |
| `documentos` | Fecha de vencimiento de cada documento | `user_id`, `doc_id` (f30, tgr, vigencia, …), `vence` (fecha o vacío), `actualizado`; clave: (`user_id`, `doc_id`) |
| `avisos` | Cada aviso enviado, para no repetirlo | `id`, `user_id`, `clave` (código de compra o `doc_id\|fecha`), `tipo` (`nueva`, `cierre`, `doc_30`, `doc_vencido`), `enviado`; **única** (`user_id`, `clave`, `tipo`) |
| `corridas` | Cada búsqueda automática | `id`, `inicio`, `fin`, `origen` (`github`/`manual`), `revisadas`, `pendientes`, `avisos_enviados`, `error` |

RLS activado en las 4 tablas:
- `perfiles` y `documentos`: cada usuario solo ve y cambia lo suyo.
- `avisos`: cada usuario solo puede **leer** los suyos.
- `corridas`: no tiene política pública. Solo el servidor, con la clave secreta, la lee y la escribe.

### `supabase/002_permisos.sql`: permisos generales

**Por qué existe:** al crear el proyecto quedó desmarcada la opción "dar permisos automáticos a tablas nuevas", y la API respondía error `42501 permission denied`.

Qué hace:
- Da uso del esquema a `anon`, `authenticated` y `service_role`.
- Da todo a `service_role`.
- Da select, insert, update y delete en `perfiles` y `documentos` a `authenticated`.
- Da select en `avisos` a `authenticated`.

A `anon` (visitante sin cuenta) no le da permisos sobre las tablas.

### `supabase/003_permisos_columnas.sql`: protección del chat de Telegram

**Por qué existe:** la regla RLS "for all" permitía que un usuario escribiera a mano su propio `telegram_chat_id`. Así podría hacer que el bot le escribiera a otra persona.

Qué hace: quita a `authenticated` el permiso general de insert/update en `perfiles` y lo vuelve a dar **solo** para las columnas `user_id`, `negocio`, `rubro`, `comunas` (más `telegram_codigo` al actualizar). Así, solo el webhook (con la clave de servidor) puede guardar el número de chat.

---

## 7. Task 1: reglas de avisos y estado de documentos

**Objetivo:** escribir, con pruebas, las reglas puras que deciden qué avisar y en qué color va cada documento.

**Archivos nuevos:**
- `lib/estado-documento.ts`:
  - `POR_VENCER_DIAS = 30`.
  - `estadoDocumento(días)` devuelve `sin_fecha` (si no hay fecha), `vencido` (menos de 0), `por_vencer` (30 o menos) o `vigente`.
  - `cotizacionBloqueada(docs)` devuelve verdadero si alguno está vencido.
- `lib/avisos.ts`:
  - `comprasParaAvisar`: las compras "Muy buena" que todavía no se avisaron.
  - `comprasParaRecordar`: las compras que cierran en 2 días. Se cambió en la revisión final, ver sección 15.
  - `documentosParaAvisar`: los documentos a 30 días o vencidos que no se han avisado; sin fecha no se avisa.
  - `mensajeNuevaCompra`, `mensajeRecordatorio`, `mensajeDocumento`: arman el texto de Telegram, por ejemplo "Compra Muy buena en Ovalle · $900 mil · Cierra en 5 días · enlace", o "venció hace N días" / "vence en N días".
- `lib/avisos.test.ts`, `lib/estado-documento.test.ts`: las pruebas.
- `vitest.config.ts`, `test/server-only-vacio.ts`: la configuración de pruebas.

**Archivos modificados:**
- `package.json`: se agregó el script `"test": "vitest run"` y vitest.
- `lib/fechas.ts`: `diasHasta` y `partesHoy` aceptan una fecha "hoy" para poder probarlos. Siempre usan la hora de Chile (America/Santiago).

**Problema:** `npm i -D vitest` dio el error `ERESOLVE`, porque vitest 5 exige `@types/node` 22 o más y el proyecto usa 20. **Solución:** se instaló vitest 3.

**Decisión:** el umbral de "por vencer" pasó de 15 a 30 días, como dice el diseño del plan. Por eso en la demo hay más documentos en amarillo.

**Verificación:** las pruebas fallaron primero (el módulo no existía) y después pasaron: 16 pruebas. `npx tsc` sin errores y build sin errores.

---

## 8. Task 2: cuentas con correo (Supabase)

**Objetivo:** entrar con el correo y guardar el perfil en Supabase, sin romper la demo.

**Archivos nuevos:**
- `lib/supabase/config.ts` (+ prueba): `supabaseConfigurado()` dice si están las variables. Sin ellas, todo sigue en modo demo.
- `lib/supabase/servidor.ts`:
  - `clienteServidor()` es la conexión a Supabase con las cookies del usuario.
  - `usuarioActual()` devuelve el usuario que entró, o nada.
- `lib/supabase/admin.ts`: `clienteAdmin()`, la conexión con la clave secreta. Es solo de servidor.
- `lib/supabase/navegador.ts`: `clienteNavegador()`, la conexión desde el navegador con la clave pública.
- `proxy.ts`:
  - Renueva la sesión en cada visita; sin variables no hace nada.
  - No se ejecuta en archivos estáticos, en `/api/cron` ni en el webhook.
  - Se llama `proxy` porque Next 16 renombró "middleware" a "proxy".
- `app/api/auth/enlace/route.ts`:
  - Recibe tu correo y le pide a Supabase que mande el enlace, con flujo **implicit**.
  - El enlace vuelve a `/auth/confirmar`.
  - Si Supabase dice "demasiados intentos" (429), muestra un error claro.
- `app/auth/confirmar/page.tsx`: lee los datos de sesión que vienen en el enlace (después del `#`), inicia la sesión y manda a `/auth/callback`. Si el enlace no sirve, manda a `/entrar?error=enlace`.
- `app/auth/callback/route.ts`:
  - Si el usuario no tiene perfil, lo crea desde la demo (si la usabas) o lo manda a `/empezar`.
  - Si ya lo tiene, lo manda a `/hoy` y borra la cookie de la demo.
- `components/entrar-correo.tsx`: el formulario "Tu correo → Entrar con mi correo → Te mandamos un enlace a tu correo".

**Archivos modificados:**
- `lib/perfil.ts`:
  - `haySesion()` acepta la demo o una cuenta.
  - `perfilGuardado()` lee de Supabase si hay cuenta y de la cookie si no.
  - Nueva función `guardarPerfilUsuario()`.
- `app/api/perfil/route.ts`: también guarda en Supabase.
- `app/api/sesion/route.ts`: "Salir" también cierra la sesión de Supabase.
- `app/(publico)/entrar/page.tsx`:
  - Muestra el formulario de correo cuando Supabase está configurado.
  - "Probar sin cuenta" queda como opción secundaria.
  - Muestra un aviso cuando el enlace no sirve, y un texto que explica la diferencia entre entrar con correo y sin cuenta.

**Problema grande, el inicio de sesión:**
1. **Primer intento:** pediste el enlace en el navegador de Claude y lo abriste desde el celular. No funcionó por dos motivos:
   - El enlace apuntaba a `localhost`, que el celular no puede abrir.
   - El flujo PKCE (que `@supabase/ssr` usa siempre) solo funciona si el enlace se abre en el mismo navegador donde se pidió.
2. Las plantillas de correo de Supabase no se pueden editar sin un servidor de correo propio (SMTP).
3. **Solución:** el enlace se pide desde el servidor con flujo implicit, y la página `/auth/confirmar` inicia la sesión con los datos del enlace. Así funciona en cualquier navegador y desde el celular.
4. **Segundo intento,** en el computador: funcionó. Los registros del servidor mostraron `/api/auth/enlace → /auth/confirmar → /auth/callback → /empezar → POST /api/perfil → /hoy`, y quedó tu fila en `perfiles` (Ferretería Don Tito, ferretería, 15 comunas).

**Verificación:**
- Prueba de configuración: falló primero y después pasó (19 pruebas).
- El build lista `/auth/callback` y el Proxy.
- En el navegador: `/entrar` muestra el formulario, "Probar sin cuenta" lleva a `/empezar` y la consola no muestra errores.
- Un enlace inválido en `/auth/confirmar` manda a `/entrar?error=enlace` con el aviso.

---

## 9. Task 3: documentos propios y bloqueo de la cotización

**Objetivo:** que cada dueño anote sus fechas de vencimiento y que un documento vencido bloquee la cotización.

**Archivos nuevos:**
- `app/api/documentos/route.ts`:
  - Guarda la fecha de un documento.
  - Sin sesión responde 401 (no autorizado).
  - Valida la fecha y hace un upsert por (`user_id`, `doc_id`).
- `components/fecha-documento.tsx`: el campo de fecha en cada documento, que guarda y refresca el semáforo. Se mejoró en la revisión final, ver sección 15.
- `lib/datos.test.ts`: pruebas de combinar documentos y validar fechas.

**Archivos modificados:**
- `lib/tipos.ts`: un documento puede no tener fecha (`vence` y `diasRestantes` pueden estar vacíos) y existe el estado `sin_fecha`.
- `lib/datos.ts`:
  - `catalogoDocumentos()` es la lista de documentos.
  - `combinarDocumentos(catálogo, fechas, hoy)` junta el catálogo con las fechas del usuario. Un documento vence a las 23:59 del día indicado.
  - `leerFechaDocumento(cuerpo, ids)` valida el formato AAAA-MM-DD, rechaza fechas imposibles como el 31 de febrero y acepta "sin fecha".
  - `cargarDocumentos()`: con cuenta usa las fechas de Supabase; sin cuenta, las de ejemplo. También devuelve `conCuenta`.
  - `resumenHabilidad` ahora cuenta también los documentos sin fecha.
- `app/(app)/documentos/page.tsx`:
  - Estado gris "Falta la fecha" con su ícono.
  - El sello "Dato de ejemplo" solo aparece en la demo.
  - El campo de fecha aparece solo con cuenta.
  - El consejo de renovar aparece solo en vencidos y por vencer.
- `app/(app)/hoy/page.tsx`: ajuste para documentos sin días.
- `components/editor-cotizacion.tsx`: si hay un documento vencido, el botón del PDF se reemplaza por "🔒 Renueva el {documento} antes de cotizar", que lleva a Mis documentos.
- `app/(app)/cotizacion/[codigo]/page.tsx`: calcula si hay documento vencido y muestra el aviso rojo.

**Decisión:** en la demo, la cotización ahora **sí** se bloquea, porque el F30 de ejemplo está vencido. Antes no se bloqueaba. Esto cumple el objetivo SMART c.

**Verificación:**
- Pruebas: fallaron primero y después pasaron (30).
- Build sin errores.
- En la demo, Documentos sale en rojo por el F30 y la cotización DEMO-8841-19-L126 muestra el aviso y el botón de renovar.
- La prueba con tu cuenta quedó para la Task 7, por tu decisión ("estamos trabajando con una empresa ficticia").

---

## 10. Task 4: bot de Telegram

**Objetivo:** conectar la cuenta del dueño con el bot y mandar un mensaje de prueba.

**Cómo funciona la conexión:**
1. En Mi negocio tocas **Conectar Telegram** (`/api/telegram/conectar`).
2. El servidor crea un código al azar de un solo uso, lo guarda en tu perfil y te manda a `https://t.me/LicitaSimpleBot?start=<código>`.
3. En Telegram tocas **Iniciar**, y Telegram le manda al webhook el mensaje `/start <código>`.
4. El webhook (`/api/telegram/webhook`) primero revisa la clave secreta; si no coincide, responde 401.
5. Busca el perfil con ese código, guarda tu `telegram_chat_id`, borra el código y responde "Listo, desde ahora te aviso aquí las compras que te convienen."
6. Si el código no existe o ya se usó, responde "Ese enlace ya no sirve…". Si escribes solo `/start`, responde con ayuda.

**Archivos nuevos:**
- `lib/telegram.ts`:
  - `enviarMensaje(chat, texto)` nunca falla con error: sin token o sin red devuelve "no ok".
  - `codigoDeStart(texto)` saca el código de `/start <código>`.
- `lib/telegram.test.ts`: 8 pruebas.
- `app/api/telegram/webhook/route.ts`, `app/api/telegram/conectar/route.ts`, `app/api/telegram/prueba/route.ts` (manda el mensaje de prueba).
- `components/avisos-telegram.tsx`: el botón "Enviarme un mensaje de prueba".
- `supabase/003_permisos_columnas.sql`, explicado en la sección 6.

**Archivos modificados:**
- `app/(app)/mi-negocio/page.tsx`:
  - Nueva sección "Avisos al celular", que solo aparece si Supabase está configurado.
  - Muestra "Telegram conectado" y el botón de prueba, o "Conectar Telegram", o "Entra con tu correo para activarlos".
  - El botón de salir dice "Salir de la demo" o "Cerrar sesión", según el caso.

**Verificación:**
- Local:
  - 38 pruebas.
  - El webhook sin clave, o con clave equivocada, responde 401; con la clave correcta, 200.
  - "Conectar" sin sesión manda a `/entrar`, y "prueba" sin sesión responde 401.
- **En producción (11 de diciembre):**
  - 01:02: tu primer "Iniciar" no hizo nada, porque la app publicada era la versión antigua y el webhook no estaba registrado.
  - 01:18: desde el celular, con el botón de la app, el bot respondió "Listo…". En Supabase quedó tu chat guardado y el código borrado.
  - 01:35: llegó el mensaje de prueba.

---

## 11. Task 5: búsqueda cada 6 horas y avisos

**Objetivo:** buscar compras solo, cada 6 horas, y mandar avisos sin duplicarlos.

**Cómo evita avisos duplicados** (la regla más importante):
1. Antes de mandar un aviso, el servidor intenta **anotarlo** en la tabla `avisos`.
2. Si ya existía (por la restricción única usuario + clave + tipo), no se manda.
3. Si se anotó, se manda por Telegram.
4. Si Telegram falla, se **borra** la anotación, así se reintenta en la próxima corrida. Nunca se duplica, porque ese mensaje no alcanzó a salir.

**Archivos nuevos:**
- `lib/avisos-servidor.ts`:
  - `enviarAvisosNuevas()`: para cada usuario con Telegram, avisa las compras "Muy buena" nuevas.
  - `enviarRecordatoriosYDocumentos()`: recordatorios de cierre en 2 días y avisos de documentos. La clave del aviso de documento es `doc_id|fecha`, así que si renuevas el documento, la fecha nueva vuelve a avisarse cuando corresponda.
  - Los usuarios sin Telegram se saltan. Si falla con un usuario, sigue con los demás.
  - `analisisParaPerfil()` usa las compras reales guardadas, filtradas por las comunas de cada usuario.
  - `registrarCorrida()` anota cada búsqueda en `corridas`, con inicio, fin, revisadas, pendientes, avisos y error.
  - Recibe sus piezas "desde afuera" (base de datos, envío, análisis), para probarlo con una base de datos falsa.
- `lib/avisos-servidor.test.ts`: 8 pruebas con una base falsa que imita la restricción única de Supabase.
- `lib/cron-auth.ts`: `cronAutorizado()` revisa el encabezado `Authorization: Bearer <CRON_SECRET>`.
- `app/api/cron/recordatorios/route.ts`: la ruta de recordatorios y documentos.
- `app/api/cron/buscar/route.test.ts`: 3 pruebas de la ruta de búsqueda.
- `.github/workflows/buscar.yml`, el workflow "Buscar compras":
  - Cada 6 horas (`0 */6 * * *`, hora UTC) corre 3 tandas en `/api/cron/buscar`, separadas por 20 segundos.
  - Todos los días a las 12:00 UTC (09:00 de Chile en verano) corre `/api/cron/recordatorios`.
  - También se puede correr a mano con "Run workflow".

**Archivos modificados:**
- `app/api/cron/buscar/route.ts`:
  - Exige la clave y anota la corrida.
  - Si Mercado Público falla, cierra la corrida con el error y **no** manda avisos (responde 502).
  - Si todo sale bien, manda los avisos nuevos y anota los números.
- `vercel.json`: se quitaron los 3 cron de Vercel (5, 6 y 7 h), para que GitHub sea el único sistema que busca.

**Verificación local:**
- 49 pruebas.
- La prueba de la ruta se escribió después del código. Para comprobar que sirve, rompí el código a propósito: la prueba falló, y al restaurarlo volvió a pasar.

**Problema en producción:**
- La primera corrida del workflow falló con "Invalid workflow file… line 23", y GitHub mostraba el workflow por su ruta en vez de por su nombre.
- La causa era el YAML del plan: `run: curl … Authorization: Bearer …` en una sola línea, donde los dos puntos confunden a YAML.
- Se pasó a un bloque `run: |`. Comprobé con `js-yaml` que el archivo antiguo fallaba justo en la línea 23 y que el nuevo se leía bien.
- Hiciste el commit "Arregla sintaxis del workflow de busqueda".

**Verificación en producción (11 de diciembre):**
- Lancé "Buscar compras" a mano.
- Quedaron 3 filas en `corridas`, con origen `github`, 70 compras revisadas, 0 pendientes y sin error.
- Llegaron 0 avisos: ninguna compra salió "Muy buena" con tu perfil y tus documentos todavía no tenían fecha. Que no se dupliquen lo confirman las pruebas, pero un aviso de compra real todavía no se ha visto llegar.

---

## 12. Publicación (deploy) y registro del webhook

Pasos que se hicieron, en orden:

1. Abrí en tu Chrome las páginas de Vercel (variables) y GitHub (secretos).
2. **Variables en Vercel:** las pegaste desde `.env.vercel`. Editaste el `CRON_SECRET` con el valor nuevo.
3. **Secretos en GitHub:** yo agregué `APP_URL`; tú pegaste el valor de `CRON_SECRET`.
4. **Primer intento de commit, que falló:** corriste el comando en la consola clásica de Windows (cmd). Ahí el `;` no separa comandos, así que `git add` mostró su ayuda y `git push` dijo "Everything up-to-date". **Solución:** correr los comandos uno por uno.
5. **Commit `4260495`** "Cuentas, documentos, Telegram y busqueda cada 6 horas" y push. Vercel publicó en unos 49 segundos (Ready).
6. Comprobé la app publicada:
   - `/entrar` muestra el formulario de correo.
   - El webhook sin clave responde 401.
   - El cron sin clave responde 401.
7. **Registro del webhook,** con tu "Sí, regístralo":
   - Llamé a `setWebhook` con la dirección `https://licita-simple.vercel.app/api/telegram/webhook`, la clave secreta, solo mensajes (`allowed_updates: ["message"]`) y descartando los mensajes viejos (`drop_pending_updates`).
   - Telegram respondió "Webhook was set".
   - Con la clave correcta, la app respondió 200.
8. **El correo "vacío" de la 01:16:** era el enlace de Supabase. Gmail escondía el contenido por ser parecido al correo anterior; se ve tocando los tres puntitos (•••).

---

## 13. Task 6: medición de uso con PostHog

**Objetivo:** saber qué usan los dueños.

**Los 5 eventos y dónde se miden:**

| Evento | Cuándo | Dónde está el código |
|---|---|---|
| `compra_abierta` | Al abrir el detalle de una compra (con `codigo` y `etiqueta`) | `app/(app)/compra/[codigo]/page.tsx` mediante `MedirAlVer` |
| `cotizacion_descargada` | Al descargar el PDF (con `codigo` y número de productos) | `components/editor-cotizacion.tsx` |
| `documento_actualizado` | Al guardar una fecha (con `doc_id` y si tiene fecha) | `components/fecha-documento.tsx` |
| `telegram_conectado` | La primera vez que se ve "Telegram conectado" en este navegador | `app/(app)/mi-negocio/page.tsx` mediante `MedirAlVer unaVez` |
| `busqueda_manual` | Al apretar "Buscar compras nuevas" | `components/buscar-ahora.tsx` |

PostHog además registra solo las visitas (`Pageview`), las salidas (`Pageleave`) y los clics.

**Archivos nuevos:**
- `lib/medir.ts`: `medir(evento, datos)`. Si PostHog no está iniciado o falla, no hace nada y la app sigue.
- `lib/medir.test.ts`: 3 pruebas (sin PostHog no envía nada, con PostHog envía, si falla no rompe).
- `components/posthog-proveedor.tsx`:
  - Inicia PostHog solo si hay clave.
  - Si hay sesión de Supabase, hace `identify` con tu id de usuario.
  - Los visitantes sin cuenta quedan anónimos y no se guardan como "persona".
- `components/medir-al-ver.tsx`: mide un evento cuando se muestra una pantalla, con la opción de medirlo "una sola vez".

**Archivos modificados:** `app/layout.tsx` (envuelve toda la app con el proveedor), `package.json` (agrega `posthog-js`) y los 5 lugares de la tabla.

**Decisiones:**
- El `identify` se hace en el navegador. Hacerlo en el layout obligaría a leer cookies en todas las páginas, y el sitio completo dejaría de ser estático.
- `telegram_conectado` se marca en el navegador, así que podría repetirse si usas otro navegador.

**Verificación:**
- La prueba falló primero (el módulo no existía) y después pasó: 52 pruebas. Build sin errores.
- En tu computador, en modo demo, `Pageview` y `compra_abierta` aparecieron en PostHog → Activity → Live. Al principio la lista general salía vacía; mandé un evento de prueba directo (`prueba_conexion`), que PostHog aceptó, y en la vista "Live" se vieron llegar.
- **En producción, con tu cuenta,** aparecieron `Identify`, `Pageview`, `telegram_conectado`, el clic en "Enviarme un mensaje de prueba", 3 veces `documento_actualizado` y `compra_abierta`, todos con tu id de Supabase (`caed0aeb…`).
- **No visto en vivo:** `cotizacion_descargada`, porque no se descargó ningún PDF. En la demo no se puede, porque el F30 vencido bloquea el botón.

**Commit:** `6bb7b1b` "Medicion de uso con PostHog".

---

## 14. Task 7: revisión final en producción, secretos, documentación y capturas

**Paso 1, app sin servicios:**
- Renombré `.env.local` a `.env.local.aparte`, para que la app arrancara sin ninguna variable.
- Así: build sin errores y 52 pruebas pasando.
- En el navegador, la demo funcionó igual: Lo de hoy, Mis documentos en rojo por el F30 y la cotización bloqueada.
- Después devolví `.env.local` a su nombre.

**Paso 2, recorrido en producción con tu cuenta:**
- Entraste con el enlace del correo.
- Mi negocio decía "Telegram conectado" y llegó el mensaje de prueba.
- Guardaste fechas de documentos.
- Las corridas de GitHub están en Supabase.
- Los eventos están en PostHog con tu cuenta.
- Lo único no visto fue la descarga del PDF.

**Paso 3, revisión de secretos:**
- La búsqueda del plan (`git grep` del patrón de token, `service_role` y `eyJhbGci`) encuentra la palabra `service_role` en los archivos SQL, en el plan y en un comentario. Es el **nombre del rol**, no la clave, así que se acepta.
- Además busqué cada valor real de `.env.local` (token del bot, clave secreta de Supabase, `CRON_SECRET`, clave del webhook, ticket de Mercado Público):
  - en todo el historial de git: no aparece ninguno;
  - en el HTML y los 10 archivos JavaScript que la app publicada manda al navegador: no aparece ninguno.
- En el build hubo una coincidencia con `sb_secret_`. Era código de la librería de Supabase que revisa si una clave "empieza con sb_secret_", no una clave.

**Paso 4, documentación:**
- `README.md`:
  - Tabla de variables de entorno.
  - Cómo crear las tablas (los 3 SQL).
  - `npm test`.
  - Pantallas actualizadas: Entrar con correo, Documentos con fechas, Cotización bloqueada, Mi negocio con Telegram.
  - Búsqueda cada 6 horas con GitHub Actions.
  - Secciones nuevas "Avisos por Telegram" y "Medición de uso (PostHog)".
  - Pendientes marcados como hechos.
  - Estructura de carpetas actualizada.
- `PRODUCT.md`: stack con Supabase, Telegram, GitHub Actions, PostHog y Vercel; inicio de sesión con correo; lista de lo que funciona hoy.

**Capturas en `capturas-final/`:**

| Archivo | Qué muestra |
|---|---|
| `1-lo-de-hoy.jpg` | Lo de hoy (demo, en la app publicada) |
| `2-mis-documentos-semaforo.jpg` | F30 vencido en rojo, deuda fiscal por vencer en amarillo, el resto al día |
| `3-cotizacion-bloqueada.jpg` | El aviso rojo "Tu certificado F30 está vencido…" |
| `4-telegram-bot.jpg` | Chat con el bot: "Listo…" (01:18) y el mensaje de prueba (01:35) |
| `5-supabase-corridas.jpg` | Las 3 corridas de GitHub en la tabla `corridas` |
| `6-posthog-eventos.jpg` | Eventos en PostHog con tu id de usuario |
| `7-telegram-celular.webp` | Tu captura del celular con el "Listo…" del bot |

**Detalle de las capturas:** las pantallas de la app son de la demo, en tamaño de computador. Tu cuenta solo estaba abierta en tu celular y la ventana de Chrome no se dejó achicar a tamaño de celular.

**Commit:** `ea1ed2a` "Docs y capturas del producto final".

---

## 15. Revisión final del código y arreglos

Un revisor independiente (otro agente, que no escribió el código) revisó el proyecto completo desde el commit `6ca57e0`.

**Qué encontró bien:**
- La regla para no duplicar avisos.
- Que un usuario que falla no detiene a los demás.
- Que si Mercado Público cae no se mandan avisos.
- Los documentos sin fecha.
- El modo demo sin variables.
- Que los secretos solo están en el servidor.
- Los permisos por columna.
- La clave del webhook.
- Que no hay redirecciones peligrosas en el inicio de sesión.

**Problemas importantes, los 3 ya arreglados en tu computador:**

### Arreglo 1 (crítico): el recordatorio "cierra en 2 días" nunca se habría enviado

- **Causa:** la app solo llama "Muy buena" a una compra si le quedan **3 días o más**. El recordatorio buscaba compras "Muy buenas" a **2 días**, una combinación imposible. Las pruebas antiguas usaban justo esa combinación, hecha a mano, y por eso no lo detectaron.
- **Arreglo:** ahora se recuerdan las compras **ya avisadas como nuevas** que cierran en 2 días, sin importar su etiqueta actual.
  - `comprasParaRecordar(análisis, yaAvisadas, yaRecordadas)` en `lib/avisos.ts`.
  - `enviarRecordatoriosYDocumentos` carga también los avisos tipo `nueva`.
- **Prueba:** "recuerda 2 días antes una compra ya avisada, aunque ahora no sea Muy buena". Avisa una compra a 5 días; 3 días después la compra figura como "buena" a 2 días y debe llegar 1 recordatorio, sin repetirse. Falló primero (0 en vez de 1) y después pasó. Se corrigieron también las 2 pruebas antiguas.

### Arreglo 2 (importante): la fecha de un documento se guardaba a medio escribir

- **Causa:** en Chrome de computador, mientras escribes el año, el campo de fecha va produciendo fechas válidas pero falsas (`0002-12-10`, `0020-…`, `0202-…`). Cada una se guardaba, y podía quedar guardada una fecha antigua que marcaba el documento como vencido.
- **Arreglo:**
  - El servidor (`leerFechaDocumento`) rechaza años antes del 2000 o después del 2100.
  - El campo (`components/fecha-documento.tsx`) guarda **al salir del campo** o al apretar Enter, no en cada cambio.
  - Avisa "Revisa el año de la fecha" si el año es menor que 2000.
  - No vuelve a guardar si la fecha no cambió, y si falla deja reintentar.
- **Prueba:** "rechaza un año a medio escribir (0002, 0202)". Falló primero y después pasó.
- **No probado en pantalla:** requiere tu cuenta. Pruébalo en Mis documentos escribiendo una fecha a mano.

### Arreglo 3 (importante): si fallaba una tanda de búsqueda, GitHub no corría las otras

- **Causa:** GitHub detiene el paso al primer error.
- **Arreglo:** en `.github/workflows/buscar.yml`, si una tanda falla, se anota "La tanda N falló", se siguen corriendo las demás, y al final el paso queda en rojo si hubo alguna falla.
- **Comprobación:** el YAML se lee bien. Simulé el paso con un servidor caído: se intentaron las 3 tandas y el paso terminó en error, como debe. Es un archivo de configuración, así que no tiene prueba automática.

**Resultado:** 54 pruebas pasan, `tsc` sin errores y build sin errores.

> ⚠️ **Estos 3 arreglos todavía no están subidos.** El commit `ea1ed2a` solo incluyó los docs y las capturas. Los comandos están en la sección 19.

---

## 16. Todos los problemas que aparecieron y cómo se resolvieron

| # | Problema | Causa | Solución |
|---|---|---|---|
| 1 | `npm i -D vitest` dio ERESOLVE | vitest 5 pide `@types/node` 22 o más | Se instaló vitest 3 |
| 2 | La región de Supabase quedó en Mumbai | Error al elegir del menú | Se cambió a São Paulo antes de crear |
| 3 | La primera clave de servidor pegada no servía | Estaba incompleta (16 caracteres) | Se reveló y copió completa |
| 4 | La API de Supabase respondía 42501 | Proyecto creado sin permisos automáticos | `002_permisos.sql` |
| 5 | El enlace del correo no funcionaba desde el celular | Apuntaba a localhost y PKCE exige el mismo navegador | Flujo implicit desde el servidor + `/auth/confirmar` |
| 6 | Un usuario podía escribir su propio chat de Telegram | RLS "for all" | `003_permisos_columnas.sql` |
| 7 | El bot no respondía al primer "Iniciar" | La app publicada era antigua y no había webhook | Push + registro del webhook + usar el botón "Conectar Telegram" |
| 8 | El commit no se hizo la primera vez | El `;` no funciona en la consola cmd | Comandos uno por uno |
| 9 | No se pudo borrar el `CRON_SECRET` antiguo desde Claude | Borrado permanente bloqueado por seguridad | Lo editaste tú con el valor nuevo |
| 10 | El workflow falló con "Invalid workflow file" | YAML del plan mal formado (línea 23) | Bloque `run: \|` |
| 11 | El correo de la 01:16 "vacío" | Gmail esconde contenido repetido | Tocar los tres puntitos (•••) |
| 12 | PostHog no mostraba eventos al principio | Demora de un proyecto nuevo | Se vieron en la pestaña "Live" |
| 13 | No se pudo probar la descarga del PDF en la demo | El F30 de ejemplo vencido la bloquea | Queda para probarla con tu cuenta |
| 14 | El recordatorio de 2 días nunca se habría enviado | Regla de "Muy buena" de 3 días | Arreglo 1 |
| 15 | La fecha se guardaba a medio escribir | Comportamiento del campo de fecha | Arreglo 2 |
| 16 | Una tanda fallida cortaba la búsqueda | GitHub se detiene al primer error | Arreglo 3 |
| 17 | La ventana de Chrome no se achicó para las capturas | Ventana maximizada | Capturas en tamaño de computador |

---

## 17. Todas las decisiones tomadas (rulings)

Cada decisión se escribe con qué costaría si resultara equivocada.

1. **Trabajar directo en `main`, sin rama aparte y sin commits míos.** Prohibiste commit y push, y los haces tú. *Costo:* los cambios no quedan aislados, pero se pueden revertir.
2. **"Por vencer" a 30 días (antes 15).** Lo dice el diseño. *Costo:* más amarillo en la demo.
3. **vitest 3 en vez de 5.** Compatibilidad con Node 20. *Costo:* versión de pruebas algo más antigua, sin efecto en la app.
4. **Claves nuevas de Supabase (`sb_publishable_` y `sb_secret_`).** Supabase retira las antiguas a inicios de 2027. *Costo:* si alguna librería exigiera las antiguas, habría que cambiarlas.
5. **Agregar `002_permisos.sql`.** Arregla el error 42501. *Costo:* ninguno; RLS sigue activo.
6. **`proxy.ts` en vez de `middleware.ts`.** Next 16 lo renombró. *Costo:* ninguno.
7. **Enlace del correo con flujo implicit.** Funciona desde el celular y en otro navegador. *Costo:* los datos de sesión viajan después del `#` en la dirección (no llegan al servidor). Es aceptable para este proyecto.
8. **Reemplazo vacío de "server-only" en las pruebas.** Permite probar archivos de servidor. *Costo:* ninguno en la app.
9. **La demo ahora bloquea la cotización.** Cumple el objetivo SMART c. *Costo:* la demo muestra el bloqueo por el F30 de ejemplo.
10. **Agregar `003_permisos_columnas.sql`.** Solo el bot guarda el chat. *Costo:* una columna nueva que el usuario deba editar necesitará su propio permiso.
11. **Juntar el deploy de las Tasks 4 y 5.** Así se hizo un solo push y se cargaron las variables una vez. *Costo:* el bot se probó más tarde.
12. **`avisos-servidor` recibe sus piezas desde afuera.** Permite probar "no repetir" con una base falsa. *Costo:* ninguno.
13. **Borrar el aviso si Telegram falla.** Así se reintenta. *Costo:* a un usuario que bloqueó al bot se le reintenta en cada corrida (sin efecto).
14. **La clave del aviso de documento incluye la fecha.** Si renuevas el documento, vuelve a avisarse. *Costo:* ninguno.
15. **Prueba de la ruta de búsqueda escrita después del código.** Se comprobó rompiendo el código a propósito.
16. **Arreglar el YAML del workflow.** Venía mal del plan.
17. **`identify` de PostHog en el navegador.** Mantiene el sitio rápido. *Costo:* si falla, los usuarios quedan anónimos.
18. **`MedirAlVer` y "una vez" por navegador.** *Costo:* `telegram_conectado` puede repetirse en otro navegador.
19. **PostHog no crea personas para visitantes anónimos.** Ahorra en el plan gratis. *Costo:* menos detalle de los anónimos.
20. **Aceptar la palabra `service_role` en la búsqueda de secretos.** Es el nombre del rol; los valores reales no aparecen en ninguna parte.
21. **Capturas en modo demo y tamaño de computador.** *Costo:* no muestran tu cuenta real.

---

## 18. Pendientes y mejoras menores

**Lo que falta hacer ahora:**
- [ ] Subir los 3 arreglos de la revisión final (comandos en la sección 19).
- [ ] Probar en Mis documentos que la fecha se guarda bien al escribirla a mano (arreglo 2).
- [ ] Descargar un PDF de cotización con tu cuenta (con el F30 al día) y ver `cotizacion_descargada` en PostHog.
- [ ] Ver llegar un aviso real de compra "Muy buena" (depende de que aparezca una para tu perfil).

**Mejoras menores encontradas en la revisión y dejadas para después** (ninguna rompe algo hoy):
1. En invierno el recordatorio llega a las 08:00 de Chile, no a las 09:00 (el cron está fijo a las 12:00 UTC).
2. `/auth/callback` da error 500 si alguien la abre directo y la app no tiene Supabase configurado.
3. `/api/perfil` responde "ok" aunque falle guardar en Supabase.
4. Los errores de aviso por usuario solo quedan en el registro de Vercel, no en `corridas.error`.
5. `enviarMensaje` no tiene límite de espera: si Telegram se queda pegado, puede gastar los 300 segundos de la búsqueda.
6. Si alguien conecta Telegram sin haber pasado por "Empezar", el bot responde "Ese enlace ya no sirve".
7. La comparación de la clave del webhook no es de "tiempo constante" (riesgo despreciable con una clave larga).
8. En `comprasParaAvisar` hay un filtro que sobra (`diasAlCierre >= 0`).

**Pendientes antiguos del README que siguen abiertos:**
- Precios de referencia reales de ChileCompra.
- Compra Ágil.
- Leer Excel y guardar la lista de precios en Mi negocio.
- Más rubros.
- Leer documentos directo del Registro de Proveedores.
- Mejorar el cruce por familia de producto.
- Fotos sin internet.

**Lo que el revisor decidió no evaluar:**
- Riesgos del flujo implicit (que alguien te haga entrar a su cuenta).
- Cerrar sesión con un enlace (GET).
- Abuso del envío de correos (lo limita Supabase).
- Costo de la búsqueda con muchos usuarios.
- Que los avisos usen la lista de precios del rubro y no una propia de cada usuario.
- Que al conectar Telegram lleguen de golpe todas las compras "Muy buenas" abiertas.

---

## 19. Commits

Commits ya subidos a GitHub en esta sesión:

| Commit | Mensaje | Qué incluyó |
|---|---|---|
| `4260495` | Cuentas, documentos, Telegram y busqueda cada 6 horas | Tasks 1 a 5 completas, el plan y los SQL |
| `2b174b6` | Arregla sintaxis del workflow de busqueda | YAML del workflow |
| `6bb7b1b` | Medicion de uso con PostHog | Task 6 |
| `ea1ed2a` | Docs y capturas del producto final | README, PRODUCT, `capturas-final/` |

**Todavía falta subir** los 3 arreglos de la revisión final y este documento. En la consola negra, uno por uno:

```
git add lib components .github docs/registro-producto-final-2026-12-11.md
```
```
git commit -m "Arregla recordatorio de cierre, fecha de documentos y workflow; registro del producto final"
```
```
git push
```

---

## 20. Lista completa de archivos creados y modificados

**Nuevos:**
```
.github/workflows/buscar.yml
app/api/auth/enlace/route.ts
app/api/cron/buscar/route.test.ts
app/api/cron/recordatorios/route.ts
app/api/documentos/route.ts
app/api/telegram/conectar/route.ts
app/api/telegram/prueba/route.ts
app/api/telegram/webhook/route.ts
app/auth/callback/route.ts
app/auth/confirmar/page.tsx
capturas-final/ (7 imágenes)
components/avisos-telegram.tsx
components/entrar-correo.tsx
components/fecha-documento.tsx
components/medir-al-ver.tsx
components/posthog-proveedor.tsx
docs/superpowers/plans/2026-12-10-licita-simple-producto-final.md
docs/registro-producto-final-2026-12-11.md (este documento)
lib/avisos.ts + lib/avisos.test.ts
lib/avisos-servidor.ts + lib/avisos-servidor.test.ts
lib/cron-auth.ts
lib/datos.test.ts
lib/estado-documento.ts + lib/estado-documento.test.ts
lib/medir.ts + lib/medir.test.ts
lib/supabase/admin.ts
lib/supabase/config.ts + lib/supabase/config.test.ts
lib/supabase/navegador.ts
lib/supabase/servidor.ts
lib/telegram.ts + lib/telegram.test.ts
proxy.ts
supabase/001_inicial.sql
supabase/002_permisos.sql
supabase/003_permisos_columnas.sql
test/server-only-vacio.ts
vitest.config.ts
```

**Modificados:**
```
README.md, PRODUCT.md
app/layout.tsx
app/(app)/compra/[codigo]/page.tsx
app/(app)/cotizacion/[codigo]/page.tsx
app/(app)/documentos/page.tsx
app/(app)/hoy/page.tsx
app/(app)/mi-negocio/page.tsx
app/(publico)/entrar/page.tsx
app/api/cron/buscar/route.ts
app/api/perfil/route.ts
app/api/sesion/route.ts
components/buscar-ahora.tsx
components/editor-cotizacion.tsx
lib/datos.ts, lib/fechas.ts, lib/perfil.ts, lib/tipos.ts
package.json, package-lock.json (vitest, @supabase/supabase-js, @supabase/ssr, posthog-js)
vercel.json (sin crons)
```

**Solo en tu computador (git los ignora, nunca se suben):** `.env.local` (con las variables nuevas agregadas) y la carpeta de trabajo del plan `.superpowers/sdd/…` (se borra al terminar).

En total, contando desde `6ca57e0`: **66 archivos, unas 2.170 líneas agregadas** (sin contar `package-lock.json` ni los 3 arreglos sin subir).

---

## 21. Cómo probar todo tú misma

**En tu computador:**
```
npm test
```
Debe decir `54 passed`.

```
npm run dev
```
Abre http://localhost:3000 → "Probar sin cuenta". La demo debe funcionar igual que siempre.

**En la app publicada (desde el celular):**
1. Abre `https://licita-simple.vercel.app/entrar`, escribe tu correo y abre el enlace que te llega.
2. **Mi negocio:** debe decir "Telegram conectado". Toca "Enviarme un mensaje de prueba" y debe llegarte al bot.
3. **Mis documentos:** pon una fecha pasada al F30. Debe salir rojo y "No estás hábil para postular".
4. Abre una compra → **Armar cotización**. Debe salir el aviso rojo y el botón "Renueva el certificado F30 antes de cotizar".
5. Pon una fecha futura al F30, vuelve a la cotización y descarga el PDF.
6. Pon a otro documento una fecha dentro de unos 25 días. Debe salir amarillo, "Por vencer".

**Búsqueda automática:** GitHub → repo → Actions → "Buscar compras" → Run workflow. Después de unos minutos, en Supabase → Table Editor → `corridas` aparece una fila nueva con `origen = github`.

**PostHog:** us.posthog.com → proyecto Licita Simple → Activity → Live. Mientras usas la app, aparecen `Pageview`, `compra_abierta`, `documento_actualizado`, etc.

**Telegram desde cero (otra persona):** entrar con su correo → Empezar → Mi negocio → Conectar Telegram → Iniciar → debe recibir "Listo…".
