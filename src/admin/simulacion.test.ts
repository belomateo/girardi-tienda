import { expect, test } from 'vitest';
import { plata } from '../productos';
import { CHATS } from './datos';
import { VENTANA, bienvenida, respuestaDe, ventanaAbierta } from './simulacion';

const jorge = CHATS.find((c) => c.nombre === 'Jorge Benítez')!;

test('el cliente contesta según lo que le preguntan', () => {
  expect(respuestaDe('¿Me pasás tu dirección?', jorge)).toContain('Av. Rivadavia 2140');
  expect(respuestaDe('¿Qué día pasa el cobrador?', jorge)).toContain('sábados');
  expect(respuestaDe('Te armo el plan en cuotas', jorge)).toContain(plata(8000));
  expect(respuestaDe('Hola', jorge, true)).toContain('sigo interesado');
});

test('la ventana de 24 h de WhatsApp', () => {
  const ahora = 1_000_000_000;
  expect(ventanaAbierta({ ...jorge, ultimoCliente: ahora - VENTANA + 1 }, ahora)).toBe(true);
  expect(ventanaAbierta({ ...jorge, ultimoCliente: ahora - VENTANA }, ahora)).toBe(false);
});

test('la bienvenida cambia fuera de horario', () => {
  expect(bienvenida(10)).toContain('En unos minutos');
  expect(bienvenida(22)).toContain('fuera de horario');
  expect(bienvenida(8)).toContain('fuera de horario');
});
