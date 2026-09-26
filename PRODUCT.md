# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind 4 + shadcn/ui. Llamadas a Mercado Público solo desde el servidor (`app/api/...` y `lib/` con `server-only`).

## Users

Dueños de pymes que le venden (o quieren venderle) a las municipalidades de la Región de Coquimbo. Caso principal y ejemplo de la demo: una ferretería pequeña. Madurez digital baja, usan sobre todo el celular, desde el mesón del local y entre clientes. Necesitan decidir rápido si les conviene postular.

## Product Purpose

"Licita Simple" (antes "Radar Ferretero") lleva a la pyme del aviso a la cotización lista: detecta compras municipales del rubro, las cruza con la lista de precios real del local, sugiere un precio de referencia, controla la vigencia de documentos y genera el borrador de cotización. Éxito = el dueño postula a tiempo, con precio competitivo y sin quedar fuera por papeles vencidos.

## Positioning

Las plataformas de alertas existentes (Gánala Fácil, Licitados, Vendify, LicitaLAB) avisan. Licita Simple cruza cada compra con el inventario y precios propios del negocio, y entrega la cotización armada. Es genérica por rubro (códigos ONU por rubro) y la ferretería es el caso de ejemplo.

## Operating Context

- Plazo mediano de 10 días en licitaciones; 1 día hábil en Compra Ágil.
- Rubro = prefijos de código ONU (ferretería: 27, 30, 31; librería: 44, 141115; aseo: 47, 141117, 531316). Ver `lib/rubros.ts`.
- Inicio de sesión simulado (sin contraseña) y perfil en cookie: es un prototipo.
- API Mercado Público: 10.000 consultas/día, sin consultas simultáneas, el listado no trae región ni productos.
- Proyecto universitario (Organización Digital, foco Desarrollo). Presentación en vivo que no puede fallar: modo demo obligatorio.

## Capabilities and Constraints

- Pantallas 1–3 funcionales (Lo de hoy, Detalle, Mis documentos); 4–5 maquetadas (Cotización, Mi ferretería).
- Compra Ágil: adaptador vacío, API en beta.
- Todo dato inventado se marca en pantalla con "Dato de ejemplo".

## Evidence on Hand

- Ticket real de API Mercado Público (en `.env.local`).
- Datos de ejemplo: `data/lista_precios_demo.csv` (Ferretería Don Tito, ficticia), `data/precios_referencia_demo.json`, `data/documentos_demo.json`, `data/demo_licitaciones.json`. Los precios de referencia reales de ChileCompra los aportará la usuaria después.
- No existen testimonios, clientes ni métricas reales: no inventarlos.

## Product Principles

1. Cero jerga: cada número va con una frase que lo explica.
2. Decidir en segundos: lo más conveniente primero.
3. Honestidad de datos: lo inventado se ve inventado.
4. Nunca fallar en la demo: si la API cae, la app sigue.

## Accessibility & Inclusion

Letra grande (base ≥17 px), objetivos táctiles ≥44 px, contraste AA, funciona en modo oscuro.
