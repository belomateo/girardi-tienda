import { expect, test } from 'vitest';
import { comoPaga, cuotasPara } from './datos';

test('las cuotas alcanzan para cubrir el precio', () => {
  expect(cuotasPara(90000, 8000)).toBe(12); // 11 cuotas de 8.000 no llegan a 90.000
  expect(cuotasPara(90000, 9000)).toBe(10);
  expect(cuotasPara(90000, 0)).toBe(90000); // sin dato no divide por cero
});

const compra = { producto: 'x', fecha: '', cuotas: 4, pagadas: 2, valor: 1, atrasadas: 0 };
test('cómo viene pagando el cliente', () => {
  expect(comoPaga()).toBe('Cliente nuevo');
  expect(comoPaga([compra])).toBe('Buen pagador');
  expect(comoPaga([compra, { ...compra, atrasadas: 1 }])).toBe('Atrasado');
});
