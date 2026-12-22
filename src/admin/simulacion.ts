// La simulación de la demo: imita cómo se comporta WhatsApp de verdad.
// shortcut: todo es inventado y corre en el navegador; en serio lo hace la API de WhatsApp (webhooks).
import { useEffect, useRef } from 'react';
import { plata } from '../productos';
import type { Chat, Mensaje } from './datos';

const SEG = 1000;
export const VENTANA = 24 * 3600 * SEG; // regla de Meta: pasadas 24 h del último mensaje del cliente, sólo plantillas

export const ventanaAbierta = (c: Chat, ahora = Date.now()) => ahora - (c.ultimoCliente ?? 0) < VENTANA;

export const horaAhora = () => new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

// Plantillas aprobadas por Meta: lo único que se puede mandar con la ventana cerrada (y se paga).
export const PLANTILLAS: [string, (c: Chat) => string][] = [
  ['Seguimiento', (c) => `Hola ${c.nombre.split(' ')[0]}! Te escribimos de Girardi por el ${c.producto}. ¿Seguís interesado? Respondé este mensaje y te ayudamos.`],
  ['Entrega', (c) => `Hola ${c.nombre.split(' ')[0]}! Tu pedido de Girardi (${c.producto}) sale hoy. Te avisamos cuando estemos cerca.`],
  ['Cobro', (c) => `Hola ${c.nombre.split(' ')[0]}! Te recordamos que esta semana pasa el cobrador de Girardi.`],
];

// La bienvenida automática: de 9 a 19 avisa que ya lo atienden; fuera de horario, que mañana.
export const bienvenida = (hora: number) =>
  hora >= 9 && hora < 19
    ? '¡Hola! Gracias por escribir a Girardi. En unos minutos te atiende una persona del equipo.'
    : '¡Hola! Gracias por escribir a Girardi. Ahora estamos fuera de horario: te respondemos mañana desde las 9.';

// Qué contesta el cliente según lo que le escribió Girardi.
export function respuestaDe(texto: string, c: Chat, esPlantilla = false): string {
  const t = texto.toLowerCase();
  if (esPlantilla) return 'Sí, sigo interesado. ¿Me pasás cómo seguimos?';
  if (/zona|direcci|dónde|donde/.test(t)) return c.direccion ? `Estoy en ${c.direccion}, ${c.zona}.` : `Vivo en ${c.zona}, cerca de la plaza.`;
  if (/día|dia|cobrador|pase/.test(t)) return 'Los sábados a la mañana me queda bien.';
  if (/cuota|plan|precio|pagar/.test(t)) return `¿Y si lo hago en más cuotas? Puedo pagar ${plata(c.puedePagar)} por semana.`;
  if (/entreg|llev|env[ií]/.test(t)) return 'Dale, ¿qué día me lo traerían?';
  if (/gracias|listo|confirm/.test(t)) return '¡Gracias a ustedes!';
  return 'Dale, perfecto.';
}

// Las consultas que van entrando solas mientras se mira la demo.
type Llegada = Omit<Chat, 'id' | 'sinLeer' | 'mensajes' | 'etapa' | 'agente'> & { mensajes: Omit<Mensaje, 'hora'>[] };
const pedido = (p: string, c: number, cuota: number, total: number) =>
  `Hola Girardi! Quiero comprar: ${p}, en ${c} cuotas semanales de ${plata(cuota)} (total ${plata(total)}). Me dicen si llega a mi zona?`;

const LLEGAN: Llegada[] = [
  {
    nombre: 'Gisela Moreno', telefono: '+54 9 11 5555-0201', zona: 'Merlo', origen: 'Anuncio de Meta', anuncio: 'Colchón · Navidad',
    producto: 'Colchón 2 plazas', precio: 180000, cuotas: 12, puedePagar: 15000,
    mensajes: [{ de: 'cliente', texto: pedido('Colchón 2 plazas', 12, 15000, 180000) }],
  },
  {
    nombre: 'Paola Giménez', telefono: '+54 9 11 5555-0202', zona: 'Ituzaingó', origen: 'Instagram',
    producto: 'Acolchado', precio: 75000, cuotas: 8, puedePagar: 9375,
    mensajes: [{ de: 'cliente', texto: '¿Este lo tienen en 2 plazas?', tipo: 'foto', foto: 'acolchado' }],
  },
  {
    nombre: 'Ramón Quiroga', telefono: '+54 9 11 5555-0203', zona: 'Castelar', origen: 'Página web',
    producto: 'Juego de ollas', precio: 120000, cuotas: 12, puedePagar: 10000,
    mensajes: [
      { de: 'cliente', texto: pedido('Juego de ollas', 12, 10000, 120000) },
      { de: 'cliente', texto: 'Audio', tipo: 'audio', duracion: '0:18' },
    ],
  },
  {
    nombre: 'Héctor Vera', telefono: '+54 9 11 5555-0204', zona: 'Morón', origen: 'Anuncio de Meta', anuncio: 'Ventilador · Verano',
    producto: 'Ventilador de pie', precio: 90000, cuotas: 10, puedePagar: 9000,
    mensajes: [{ de: 'cliente', texto: pedido('Ventilador de pie', 10, 9000, 90000) }],
  },
];

type Opciones = {
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  abierto: () => number | null; // el chat que está mirando el agente: ése no suma «sin leer»
  avisar: (c: Chat, texto: string) => void;
};

let siguienteId = 5000;
export const nuevoId = () => ++siguienteId;

export function useSimulacion({ setChats, abierto, avisar }: Opciones) {
  const timers = useRef<number[]>([]);
  const luego = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const cambiar = (id: number, fn: (c: Chat) => Chat) => setChats((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  // El cliente recibe, lee, escribe y contesta.
  const responder = (chat: Chat, msgId: number, texto: string, esPlantilla = false) => {
    const tilde = (estado: Mensaje['estado']) => (c: Chat) => ({ ...c, mensajes: c.mensajes.map((m) => (m.id === msgId ? { ...m, estado } : m)) });
    luego(1.2 * SEG, () => cambiar(chat.id, tilde('entregado')));
    luego(3 * SEG, () => cambiar(chat.id, (c) => ({ ...tilde('leido')(c), escribiendo: true })));
    luego(6.5 * SEG, () => {
      const r = respuestaDe(texto, chat, esPlantilla);
      cambiar(chat.id, (c) => ({
        ...c,
        escribiendo: false,
        ultimoCliente: Date.now(),
        sinLeer: abierto() === c.id ? 0 : c.sinLeer + 1,
        mensajes: [...c.mensajes, { de: 'cliente', texto: r, hora: horaAhora(), id: nuevoId() }],
      }));
      if (abierto() !== chat.id) avisar(chat, r);
    });
  };

  // Una consulta nueva cada tanto, con su bienvenida automática.
  useEffect(() => {
    LLEGAN.forEach((l, i) => {
      luego((12 + i * 35) * SEG, () => {
        const id = nuevoId();
        const chat: Chat = {
          ...l, id, etapa: 'Nuevo', agente: 'Sin asignar', sinLeer: l.mensajes.length, ultimoCliente: Date.now(),
          mensajes: l.mensajes.map((m) => ({ ...m, hora: horaAhora(), id: nuevoId() })),
        };
        setChats((cs) => [chat, ...cs]);
        avisar(chat, chat.mensajes[0]!.texto);
        luego(1.5 * SEG, () =>
          cambiar(id, (c) => ({
            ...c,
            mensajes: [...c.mensajes, { de: 'agente', texto: bienvenida(new Date().getHours()), hora: horaAhora(), tipo: 'auto', estado: 'leido', id: nuevoId() }],
          })),
        );
      });
    });
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { responder };
}

// Un «tilín» corto para cuando entra un mensaje (sin archivos de sonido).
export function sonar() {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.12);
      o.stop(ctx.currentTime + i * 0.12 + 0.25);
    });
  } catch {
    // El navegador no deja sonar hasta que la persona toca algo: no pasa nada.
  }
}
