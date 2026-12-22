// shortcut: catálogo inventado para la demo; en T1 sale de una vista pública de Supabase.
export type Producto = { id: number; nombre: string; precio: number; cuotas: number; foto: string };

export const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Colchón 2 plazas', precio: 180000, cuotas: 12, foto: 'colchon' },
  { id: 2, nombre: 'Juego de sábanas', precio: 45000, cuotas: 6, foto: 'sabanas' },
  { id: 3, nombre: 'Ventilador de pie', precio: 90000, cuotas: 10, foto: 'ventilador' },
  { id: 4, nombre: 'Juego de ollas', precio: 120000, cuotas: 12, foto: 'ollas' },
  { id: 5, nombre: 'Licuadora', precio: 60000, cuotas: 8, foto: 'licuadora' },
  { id: 6, nombre: 'Acolchado', precio: 75000, cuotas: 8, foto: 'acolchado' },
];

// shortcut: número de mentira hasta que Girardi pase el real.
export const WHATSAPP = '5490000000000';

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
export const plata = (n: number) => pesos.format(n);

// Sin recargo: el precio de lista ya está financiado. Se redondea para arriba al peso.
export const valorCuota = (p: Producto) => Math.ceil(p.precio / p.cuotas);

export const whatsapp = (texto: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

export const MENSAJE_GENERAL = 'Hola Girardi! Quiero consultar por un producto en cuotas.';

export const mensajeCompra = (p: Producto) =>
  `Hola Girardi! Quiero comprar: ${p.nombre}, en ${p.cuotas} cuotas semanales de ${plata(valorCuota(p))} ` +
  `(total ${plata(p.precio)}). Me dicen si llega a mi zona?`;
