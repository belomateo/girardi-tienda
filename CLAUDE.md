# Girardi Tienda — instrucciones para Claude

Tienda online de Girardi Hogar (productos para el hogar, venta en cuotas).
React + Vite + TypeScript, Supabase. Todo en español.

Es el hermano público de **03-Girardi-Hogar** (el sistema de venta y cobranza
puerta a puerta). **Comparten la misma base de Supabase**: el catálogo, los
precios y el stock son uno solo.

## Al empezar CUALQUIER sesión, en este orden

1. **`git pull`** — el repo se toca desde más de una máquina.
2. Leer **[estado.md](estado.md)** — hito en curso, qué se cerró, qué falta.
   Techo: 250 líneas.

## Lo innegociable

- Se trabaja **de a un hito**, del mapa de estado.md.
- **El hito se escribe antes de codearse**, con criterios de aceptación
  numerados. Lo que aparezca fuera es **hito nuevo**.
- **Nada se sube a GitHub sin el cierre**, hecho por quien implementa:
  typecheck, pruebas (cada una nueva vista fallar), build, auditoría de
  seguridad antes del push, y la pantalla vista andar en celular y escritorio.
- Al terminar la sesión se **actualiza estado.md**. estado.md nunca miente.
- Jamás se versionan `.xlsx`, datos reales de clientes ni secretos (`.env`).

## La base compartida: la regla de oro

La tienda es **pública**: cualquiera la abre sin usuario. Por eso:

- La tienda **sólo lee el catálogo**: nombre, foto, precio, planes de cuotas y
  si hay stock (sí/no, no la cantidad). Lo lee de **vistas o funciones hechas
  para la tienda**, nunca de las tablas del sistema.
- La tienda **nunca ve** clientes, cobranzas, vendedores, cajas, rutas ni
  nada de 03-Girardi-Hogar fuera del catálogo.
- Los pedidos entran por **una función que valida todo del lado de la base**
  (precio, stock, datos mínimos). El navegador no decide precios.
- Toda migración nueva para la tienda va en el repo de **03-Girardi-Hogar**
  (ahí vive la base) y se prueba que no rompa nada de lo que ya anda.
- En la tienda sólo va la clave pública (anon) de Supabase. La de servicio,
  jamás.

## Cómo se compra (decidido el 2026-12-20)

- **Toda compra termina en WhatsApp.** Cada producto tiene «Comprar por
  WhatsApp», que abre el chat con el pedido escrito (producto, cuotas, total).
  **La web no cobra nada**: sin carrito, sin Mercado Pago, sin usuarios.
- Las cuotas se cobran como siempre: el vendedor en la puerta.
- Mercado Pago o pedidos que entren solos al sistema son hitos nuevos, sólo si
  Mateo los pide.

## Siempre lo más profesional posible (regla de Mateo, 2026-12-20)

- La tienda tiene que verse **como una tienda grande de verdad**. Modelo a
  seguir: **https://www.tiendabuddy.ar/** (estructura, orden de secciones,
  tarjetas de producto, banners). Tiene que quedar **muy parecida**, con la
  marca de Girardi.
- **Primero el celular, siempre** (Mateo, 2026-12-22): la tienda y el panel se
  diseñan para el celular y después se acomodan a la compu. En el celular el
  panel va como WhatsApp: lista → chat → ficha, y el menú abajo. Nada de
  tablas que obliguen a deslizar de costado: en el celular son tarjetas.
- **Nada de emojis** en la interfaz: íconos lisos (Material Symbols) o logos
  oficiales.
- Fotos de calidad, todas con el mismo estilo (fondo crema `#f4f1ec`, luz de
  estudio). **Si falta una foto o un banner, se le pide a Mateo** con el
  prompt listo para generarla y el nombre de archivo; no se pone un relleno.
- Antes de dar algo por terminado, mirarlo al lado de la tienda de Buddy en
  celular y en escritorio.

## La marca (la misma del sistema)

- Colores y tipografías en **[src/styles/tokens.css](src/styles/tokens.css)**,
  copiado de 03-Girardi-Hogar. No inventar colores nuevos.
  - Azul de la casa `#0176c2` (botones, enlaces).
  - Ciruela `#372138` (títulos, «Productos para el hogar»).
  - Fondos cálidos (`#f4f1ec`), con modo oscuro.
  - Textos: DM Sans; títulos: Poppins.
- Logos en `public/assets/` (`logo-light.png`, `logo-dark.png`) e íconos.
- Es una tienda, no un panel: fotos grandes, precio en cuotas bien visible,
  botón de compra claro. Pensada primero para celular.

## Código

- Antes de escribir algo nuevo, buscar si ya existe en 03-Girardi-Hogar
  (formato de plata, planes de cuotas, imágenes) y reusar la misma lógica.
- Plata siempre en pesos enteros, como en el sistema.
- Lo mínimo que funcione; nada "para más adelante".
