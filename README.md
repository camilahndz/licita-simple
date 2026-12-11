# Licita Simple (prototipo)

Del aviso a la cotización lista: detecta compras municipales de la Región de Coquimbo para el rubro de cada pyme, las cruza con su lista de precios, las ordena por conveniencia, revisa sus documentos y arma el borrador de cotización. Hoy funciona con tres rubros de ejemplo: Ferretería (el caso principal), Librería y oficina, y Aseo e higiene.

Proyecto universitario · Organización Digital · foco tecnológico "Desarrollo".

## Cómo correrlo

Necesitas Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Recorrido: **Inicio** (landing) → **Entrar** (con tu correo, o "Probar sin cuenta") → **Empezar** (rubro, comunas, lista de precios) → **Lo de hoy**. Para verla como celular: F12 → ícono de teléfono.

Publicada en https://licita-simple.vercel.app.

### Variables de entorno
Van en `.env.local` en la raíz (está en `.gitignore`, nunca se sube) y en Vercel → Settings → Environment Variables. **Sin ninguna, la app funciona igual en modo demo** con los datos de ejemplo.

| Variable | Para qué | ¿Secreta? |
|---|---|---|
| `MP_TICKET` | Consultar la API de Mercado Público | Sí |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cuentas con correo y guardar perfil y documentos (Supabase) | No (clave pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | El servidor escribe avisos y corridas | Sí |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` | Bot @LicitaSimpleBot que manda los avisos | El token sí |
| `TELEGRAM_WEBHOOK_SECRET` | Comprobar que los mensajes al bot vienen de Telegram | Sí |
| `CRON_SECRET` | Proteger `/api/cron/*` (el mismo valor va en GitHub → Secrets) | Sí |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Medir el uso con PostHog | No |
| `APP_URL` | Dirección pública para los enlaces de los avisos | No |
| `BLOB_READ_WRITE_TOKEN` | Caché de compras en Vercel Blob | Sí |

Las tablas de Supabase se crean pegando en su SQL Editor, en orden, `supabase/001_inicial.sql`, `002_permisos.sql` y `003_permisos_columnas.sql`.

### Pruebas
```bash
npm test
```

## Qué hay en cada pantalla

| Pantalla | Ruta | Estado |
|---|---|---|
| Inicio (landing) | `/` | ✅ Qué es, cómo funciona, rubros y preguntas |
| Entrar | `/entrar` | ✅ Con correo (enlace de un solo uso, sin contraseña) o "Probar sin cuenta" |
| Empezar | `/empezar` | ✅ 3 pasos: rubro y nombre → comunas → lista de precios (de ejemplo) |
| Lo de hoy | `/hoy` | ✅ Compras del rubro y las comunas elegidas. "Ejemplo" usa la demo; "En vivo", compras reales |
| Detalle de la compra | `/compra/[código]` | ✅ Decisión en una tarjeta, productos y datos plegados |
| Mis documentos | `/documentos` | ✅ Semáforo y "hábil para postular". Con cuenta, anotas la fecha de vencimiento de cada documento (amarillo a 30 días o menos) |
| Armar cotización | `/cotizacion/[código]` | ✅ Edita precios y descarga PDF. Si un documento está vencido, el PDF queda bloqueado hasta renovarlo |
| Mi negocio | `/mi-negocio` | 🟡 Cambiar rubro, comunas, conectar Telegram y mensaje de prueba; la lista de precios es vista previa de CSV |

## Cómo funciona la conexión real
1. Consulta las compras activas de las **15 municipalidades** de la región (una consulta por muni).
2. Pide el detalle de cada compra (los productos solo vienen en el detalle), **de a una y con 2,5 s de pausa**, porque la API rechaza consultas simultáneas. Cada búsqueda es una **tanda** de ~3 minutos (Vercel corta a los 300 s); lo que no alcanza queda pendiente y la pantalla lanza la tanda siguiente sola hasta revisar todo (`components/buscar-ahora.tsx`).
3. Al mostrar, se queda con las compras que tienen al menos un producto del rubro elegido (códigos ONU definidos en `lib/rubros.ts`; ferretería = 27, 30 o 31).
4. Todo queda en caché en `data/cache/` (ignorado por git), así no se gastan consultas dos veces.

Se activa con el botón **"Buscar compras nuevas"** en la vista "En vivo" (la primera vez tarda unos 10 minutos; después solo revisa las compras nuevas). Además, **GitHub Actions** (`.github/workflows/buscar.yml`) busca **cada 6 horas**: corre 3 tandas en `/api/cron/buscar`, protegido con `CRON_SECRET`, y cada corrida queda anotada en la tabla `corridas` de Supabase. Se puede lanzar a mano en GitHub → Actions → "Buscar compras" → Run workflow.

## Avisos por Telegram
1. Entra con tu correo → **Mi negocio** → **Conectar Telegram**. Se abre @LicitaSimpleBot con un código de un solo uso; toca **Iniciar** y el bot responde "Listo…".
2. Después de cada búsqueda llega un aviso por cada compra **Muy buena** nueva. Cada día a las 09:00 de Chile llegan los recordatorios (compras que cierran en 2 días) y los avisos de documentos (vencidos o a 30 días o menos).
3. Ningún aviso se manda dos veces: se anota en la tabla `avisos` antes de enviarlo; si Telegram falla, se borra la anotación y se reintenta en la siguiente corrida.

## Medición de uso (PostHog)
Se miden 5 acciones: `compra_abierta`, `cotizacion_descargada`, `documento_actualizado`, `telegram_conectado` y `busqueda_manual`, además de las visitas a cada pantalla. Con cuenta, PostHog reconoce al usuario por su id de Supabase; sin cuenta queda anónimo. Sin `NEXT_PUBLIC_POSTHOG_KEY` no se mide nada.

**Regla de conveniencia** (`lib/analisis.ts`):
- **Muy buena:** cubres el 80 % o más de los productos, tu precio no supera la referencia y quedan 3 días o más.
- **Buena:** cubres al menos la mitad de los productos.
- **Con calma:** el resto.

## Rubros
Cada rubro se define en `lib/rubros.ts` (nombre, prefijos de código ONU, negocio de ejemplo y archivos de datos). Para agregar uno: una entrada nueva ahí y sus tres archivos en `data/rubros/<rubro>/`.

## Datos de ejemplo (reemplazables)
- `data/lista_precios_demo.csv`: 40 productos de "Ferretería Don Tito" (ficticia).
- `data/precios_referencia_demo.json`: precio promedio por código ONU. **Reemplazar con datos reales de ChileCompra.**
- `data/documentos_demo.json`: 4 documentos (vigente, por vencer, vencido y otro vigente).
- `data/demo_licitaciones.json`: 13 compras inventadas de municipios de Coquimbo.
- `data/rubros/libreria/` y `data/rubros/aseo/`: 10 productos, precios de referencia y 4 compras de ejemplo por rubro.

Las fechas de la demo se calculan desde el día de hoy, así que nunca se ven vencidas. Todo dato inventado lleva el sello **"Dato de ejemplo"**.

## Pendiente
- [ ] Reemplazar los precios de referencia por datos reales de ChileCompra.
- [ ] Compra Ágil: `lib/compra-agil.ts` es un adaptador vacío (la API está en beta).
- [ ] Mi negocio: leer Excel (.xlsx) y **guardar** la lista subida (hoy solo muestra una vista previa del CSV).
- [x] Inicio de sesión con correo y perfil guardado en Supabase (sin cuenta sigue la demo con cookie).
- [ ] Más rubros (computación, alimentos, mobiliario…).
- [ ] Documentos leídos directo del Registro de Proveedores (hoy, con cuenta, el dueño anota las fechas a mano).
- [ ] El cruce por "familia" de producto (primeros 6 dígitos ONU) es aproximado: los productos "parecidos" se marcan con `=` para revisarlos a mano.
- [x] Búsqueda automática cada 6 horas (GitHub Actions) y avisos por Telegram.
- [ ] Las fotos vienen de Unsplash por internet; para una demo sin conexión, descargarlas a `public/`.

## Publicarlo en internet (Vercel)
GitHub Pages solo sirve páginas estáticas y esta app necesita un servidor para guardar el ticket en secreto. Usa **Vercel** (gratis para proyectos personales):
1. Sube el proyecto a un repositorio de GitHub (el `.gitignore` ya excluye `.env.local`).
2. En vercel.com → *Add New Project* → importa el repositorio.
3. En *Environment Variables* agrega las variables de la tabla de arriba (Production).
4. *Deploy*.
5. Caché en la nube: en Vercel → *Storage* → *Create* → **Blob** (privado) → conéctalo al proyecto marcando "Add a read-write token env var". Eso crea `BLOB_READ_WRITE_TOKEN` y la app guarda las compras consultadas en un solo archivo privado (`lib/almacen.ts`). Sin Blob, en Vercel el caché va a `/tmp` y se pierde cada tanto. En tu computador siempre usa `data/cache/`.

## Estructura
```
app/            pantallas (page.tsx) y rutas del servidor (app/api/...: búsqueda, cron, Telegram, documentos, correo)
components/     piezas visuales (tarjetas, semáforo, barra de pestañas, etc.)
components/ui/  componentes shadcn/ui adaptados a estilo iOS
lib/            lógica: API Mercado Público, cruce, conveniencia, fechas, datos
lib/supabase/   clientes de Supabase (navegador, servidor y admin)
supabase/       SQL para crear las tablas y permisos
.github/        búsqueda automática cada 6 horas
capturas-final/ capturas del producto funcionando
data/           datos de ejemplo (+ cache/ local, ignorado por git)
PRODUCT.md      qué es el producto y para quién
DESIGN.md       sistema de diseño (colores, tipografía, componentes)
```
