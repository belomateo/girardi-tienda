# Estado — Girardi Tienda

## Dónde quedamos (2026-12-18)

Demo andando en local (`npm run dev`), vista en celular: aviso arriba,
portada, 4 beneficios, 6 productos inventados con foto (`public/productos/`,
hechas con ChatGPT), «Cómo comprás» en 3 pasos, preguntas frecuentes, pie y
WhatsApp flotante. Estructura tomada de tiendabuddy.ar, sin urgencias falsas.
Toda compra va a WhatsApp (número de mentira en `src/productos.ts`).
Sin base todavía; repo público en GitHub con demo en Pages.

**Simulación realista** (2026-12-22, `src/admin/simulacion.ts`): entran 4 consultas solas (a los 12 s y cada 35 s) con aviso, sonido y contador en la pestaña; bienvenida automática (fuera de horario cambia); el cliente lee, escribe y contesta según lo que se le pregunta; tildes gris → azul; mensajes con foto y audio; ventana de 24 h de Meta: pasada, sólo plantillas (Seguimiento, Entrega, Cobro).

**Orden de la demo** (2026-12-22): primero la web, sin barra de demo arriba; al final, después del pie, la franja celeste «Cada consulta, convertida en venta» con el botón al sistema (`admin.html`), más un botón fijo abajo a la izquierda «Ver el sistema de ventas» que se ve siempre. Colores pastel (lila en vez de ciruela en los bloques grandes y en el menú del panel, celeste en lo de la demo) y textos más vendedores, sin prometer descuentos que Girardi no dio.

**Responsive** (2026-12-22): primero el celular. Panel en el celular como WhatsApp (lista → chat → ficha con flecha para volver), menú abajo, tablas como tarjetas, tablero de interesados deslizable.

**Ficha del cliente** (2026-12-22): a la derecha del chat, pestañas Datos (editables: DNI, dirección, zona, día de cobro, etiquetas), Compras (del sistema de cobranza: cuotas pagadas, atrasadas, cuánto debe; arriba «Buen pagador / Atrasado / Cliente nuevo») y Notas internas.

**Panel de ventas (CRM), demo visual** en `admin.html` (2026-12-21): bandeja
tipo WhatsApp Business, chat con respuestas rápidas y ficha del cliente
(origen/anuncio, zona, producto con stock, cuánto puede pagar, etapa, agente,
«Pasar a venta»). Todo inventado (`src/admin/datos.ts`), sin login.

Decisiones de Mateo (2026-12-21):
- WhatsApp por **API oficial de Meta** (contestar al que escribe primero es
  gratis). Varios agentes en la bandeja.
- El CRM es **panel aparte por ahora**; después se integra al sistema.
- El cliente llega por pauta de Meta → web → WhatsApp con un código del
  anuncio → ficha con origen.
- Puede vender todo el stock (celulares incluidos). Marcas: el nombre sí,
  logos sueltos o «oficial» no.

Faltan de Girardi: número de WhatsApp, razón social, CUIT, dirección,
horario, redes, precio de contado vs. en cuotas (para el CFT), foto real del
equipo, reseñas reales, y las 7 fotos de portada (prompts en el chat del
2026-12-20). Para la API: cuenta de Meta Business verificada.
Publicada como demo en GitHub Pages (repo público belomateo/girardi-tienda): tienda calcada de Buddy + panel, conectados (2026-12-22): «Comprar» en la tienda deja la consulta en el navegador y aparece en la bandeja con el anuncio de origen (?utm_campaign). Todo inventado; el panel real necesita login antes de tener datos reales.

## Mapa de hitos (a definir con criterios antes de codear)

- [ ] **T1 — Esqueleto**: Vite + React + TS con la marca, publicado en Vercel.
- [ ] **T2 — Catálogo público**: vista de la base sólo con lo que la tienda
  puede ver, y la grilla de productos.
- [ ] **T3 — Compra por WhatsApp** con el número real (sin carrito).

## Pendiente

- Número de WhatsApp de Girardi para los pedidos.
- Crear el repo en GitHub.
