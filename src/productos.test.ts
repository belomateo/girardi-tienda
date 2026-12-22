import { expect, test } from 'vitest';
import { mensajeCompra, valorCuota, whatsapp, type Producto } from './productos';

const p: Producto = { id: 9, nombre: 'Mesa & silla', precio: 100000, cuotas: 3, foto: '' };

test('la cuota redondea para arriba al peso', () => {
  expect(valorCuota(p)).toBe(33334);
});

test('el enlace de WhatsApp lleva el pedido codificado', () => {
  const url = whatsapp(mensajeCompra(p));
  expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  expect(decodeURIComponent(url.split('text=')[1]!)).toContain('Mesa & silla, en 3 cuotas');
});

test('el anuncio de origen viaja en el mensaje sólo si existe', () => {
  expect(mensajeCompra(p, 'colchon-navidad')).toMatch(/\[ref: colchon-navidad\]$/);
  expect(mensajeCompra(p, null)).not.toContain('ref:');
});
