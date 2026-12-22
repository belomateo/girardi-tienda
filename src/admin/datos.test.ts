import { expect, test } from 'vitest';
import { cuotasPara } from './datos';

test('las cuotas alcanzan para cubrir el precio', () => {
  expect(cuotasPara(90000, 8000)).toBe(12); // 11 cuotas de 8.000 no llegan a 90.000
  expect(cuotasPara(90000, 9000)).toBe(10);
  expect(cuotasPara(90000, 0)).toBe(90000); // sin dato no divide por cero
});
