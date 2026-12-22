import type { Consulta } from '../demo';
// shortcut: todo inventado para la demo visual; después sale de Supabase y de la API de WhatsApp.
export type Etapa = 'Nuevo' | 'Negociando' | 'Vendido' | 'Perdido';
export type Entrega = 'Para entregar' | 'En camino' | 'Entregado';
export type Compra = { producto: string; fecha: string; cuotas: number; pagadas: number; valor: number; atrasadas: number };
export type Nota = { autor: string; fecha: string; texto: string };
export type Mensaje = {
  de: 'cliente' | 'agente';
  texto: string;
  hora: string;
  id?: number;
  tipo?: 'foto' | 'audio' | 'plantilla' | 'auto'; // sin tipo: texto común
  foto?: string; // nombre de la foto en public/productos
  duracion?: string; // audios, «0:12»
  estado?: 'enviado' | 'entregado' | 'leido'; // los tildes de lo que manda Girardi
};
export type Chat = {
  id: number;
  nombre: string;
  telefono: string;
  zona: string;
  origen: string;
  anuncio?: string;
  producto: string;
  precio: number;
  cuotas: number;
  puedePagar: number; // cuánto puede pagar por semana, según lo que dijo
  etapa: Etapa;
  agente: string;
  sinLeer: number;
  escribiendo?: boolean;
  ultimoCliente?: number; // cuándo escribió el cliente por última vez (ms): abre la ventana de 24 h
  entrega?: Entrega; // sólo los vendidos
  // La ficha del cliente
  dni?: string;
  direccion?: string;
  diaCobro?: string;
  etiquetas?: string[];
  compras?: Compra[]; // en serio salen del sistema de cobranza de Girardi
  notas?: Nota[];
  mensajes: Mensaje[];
};

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const AGENTES = ['Malena', 'Lucas', 'Sin asignar'];
export const ETAPAS: Etapa[] = ['Nuevo', 'Negociando', 'Vendido', 'Perdido'];
export const ENTREGAS: Entrega[] = ['Para entregar', 'En camino', 'Entregado'];

export const STOCK: Record<string, number> = {
  'Colchón 2 plazas': 14,
  'Juego de sábanas': 32,
  'Ventilador de pie': 3,
  'Juego de ollas': 9,
  Licuadora: 0,
  Acolchado: 21,
};

const pedido = (p: string, c: number, cuota: string, total: string) =>
  `Hola Girardi! Quiero comprar: ${p}, en ${c} cuotas semanales de ${cuota} (total ${total}). Me dicen si llega a mi zona?`;

const BASE: Chat[] = [
  {
    id: 1, nombre: 'Rocío Fernández', telefono: '+54 9 11 5555-0101', zona: 'Merlo centro',
    origen: 'Anuncio de Meta', anuncio: 'Colchón · Navidad', producto: 'Colchón 2 plazas',
    precio: 180000, cuotas: 12, puedePagar: 15000, etapa: 'Nuevo', agente: 'Sin asignar', sinLeer: 2,
    mensajes: [
      { de: 'cliente', texto: pedido('Colchón 2 plazas', 12, '$ 15.000', '$ 180.000'), hora: '10:41' },
      { de: 'cliente', texto: 'Vivo cerca de la estación', hora: '10:42' },
      { de: 'cliente', texto: 'Audio', hora: '10:43', tipo: 'audio', duracion: '0:12' },
    ],
  },
  {
    id: 2, nombre: 'Jorge Benítez', telefono: '+54 9 11 5555-0102', zona: 'Padua',
    origen: 'Anuncio de Meta', anuncio: 'Ventilador · Verano', producto: 'Ventilador de pie',
    precio: 90000, cuotas: 10, puedePagar: 8000, etapa: 'Negociando', agente: 'Malena', sinLeer: 0,
    mensajes: [
      { de: 'cliente', texto: pedido('Ventilador de pie', 10, '$ 9.000', '$ 90.000'), hora: '09:15' },
      { de: 'agente', texto: 'Hola Jorge! Sí, llegamos a Padua. ¿Qué día te queda bien que pase el cobrador?', hora: '09:20' },
      { de: 'cliente', texto: 'Los sábados. Puedo pagar 8 mil por semana, ¿se puede?', hora: '09:31' },
    ],
  },
  {
    id: 3, nombre: 'Marta Sosa', telefono: '+54 9 11 5555-0103', zona: 'Libertad',
    origen: 'Página web', producto: 'Juego de ollas',
    precio: 120000, cuotas: 12, puedePagar: 10000, etapa: 'Vendido', agente: 'Lucas', sinLeer: 0, entrega: 'Para entregar',
    mensajes: [
      { de: 'cliente', texto: pedido('Juego de ollas', 12, '$ 10.000', '$ 120.000'), hora: 'Ayer' },
      { de: 'agente', texto: 'Listo Marta, el jueves te lo llevamos. ¡Gracias!', hora: 'Ayer' },
      { de: 'cliente', texto: 'Gracias!!', hora: 'Ayer' },
    ],
  },
  {
    id: 4, nombre: 'Luis Acosta', telefono: '+54 9 11 5555-0104', zona: 'Moreno',
    origen: 'Instagram', producto: 'Licuadora',
    precio: 60000, cuotas: 8, puedePagar: 7500, etapa: 'Negociando', agente: 'Malena', sinLeer: 1,
    mensajes: [
      { de: 'cliente', texto: pedido('Licuadora', 8, '$ 7.500', '$ 60.000'), hora: '08:02' },
      { de: 'cliente', texto: '¿Tienen en color rojo?', hora: '08:03', tipo: 'foto', foto: 'licuadora' },
    ],
  },
  {
    id: 5, nombre: 'Natalia Ruiz', telefono: '+54 9 11 5555-0105', zona: 'San Antonio de Padua',
    origen: 'Anuncio de Meta', anuncio: 'Blanquería · 2x1', producto: 'Acolchado',
    precio: 75000, cuotas: 8, puedePagar: 5000, etapa: 'Perdido', agente: 'Lucas', sinLeer: 0,
    mensajes: [
      { de: 'cliente', texto: pedido('Acolchado', 8, '$ 9.375', '$ 75.000'), hora: 'Lun' },
      { de: 'agente', texto: 'Hola Natalia! Te lo podemos armar en más cuotas si te queda más cómodo.', hora: 'Lun' },
      { de: 'cliente', texto: 'Por ahora no, gracias', hora: 'Lun' },
    ],
  },
  {
    id: 6, nombre: 'Carlos Medina', telefono: '+54 9 11 5555-0106', zona: 'Merlo norte',
    origen: 'Anuncio de Meta', anuncio: 'Colchón · Navidad', producto: 'Colchón 2 plazas',
    precio: 180000, cuotas: 12, puedePagar: 16000, etapa: 'Vendido', agente: 'Malena', sinLeer: 0, entrega: 'En camino',
    mensajes: [
      { de: 'cliente', texto: pedido('Colchón 2 plazas', 12, '$ 15.000', '$ 180.000'), hora: 'Sáb' },
      { de: 'agente', texto: 'Carlos, hoy sale la camioneta con tu colchón.', hora: '08:30' },
    ],
  },
  {
    id: 7, nombre: 'Silvia Romero', telefono: '+54 9 11 5555-0107', zona: 'Pontevedra',
    origen: 'Página web', producto: 'Juego de sábanas',
    precio: 45000, cuotas: 6, puedePagar: 7500, etapa: 'Vendido', agente: 'Lucas', sinLeer: 0, entrega: 'Entregado',
    mensajes: [
      { de: 'cliente', texto: pedido('Juego de sábanas', 6, '$ 7.500', '$ 45.000'), hora: 'Vie' },
      { de: 'cliente', texto: 'Ya me llegaron, divinas!', hora: 'Sáb' },
    ],
  },
  {
    id: 8, nombre: 'Diego Paz', telefono: '+54 9 11 5555-0108', zona: 'Marcos Paz',
    origen: 'Página web', producto: 'Ventilador de pie',
    precio: 90000, cuotas: 10, puedePagar: 9000, etapa: 'Nuevo', agente: 'Sin asignar', sinLeer: 1,
    mensajes: [{ de: 'cliente', texto: pedido('Ventilador de pie', 10, '$ 9.000', '$ 90.000'), hora: '11:05' }],
  },
];

// En cuántas cuotas semanales entra el precio si el cliente sólo puede pagar `porSemana`.
export const cuotasPara = (precio: number, porSemana: number) => Math.ceil(precio / Math.max(1, porSemana));

// Una consulta que mandó la tienda (demo) pasa a ser un chat nuevo en la bandeja.
export function chatDeConsulta(c: Consulta): Chat {
  return {
    id: c.id, nombre: `Cliente web #${c.id - 1000}`, telefono: '+54 9 11 5555-9' + String(c.id).slice(-3),
    zona: 'A confirmar', origen: c.ref ? 'Anuncio de Meta' : 'Página web', anuncio: c.ref ?? undefined,
    producto: c.producto, precio: c.precio, cuotas: c.cuotas, puedePagar: Math.ceil(c.precio / c.cuotas),
    etapa: 'Nuevo', agente: 'Sin asignar', sinLeer: 1, ultimoCliente: Date.now(),
    mensajes: [{ de: 'cliente', texto: c.texto, hora: c.hora }],
  };
}

// shortcut: fichas inventadas para la demo.
const FICHAS: Record<number, Partial<Chat>> = {
  1: { etiquetas: ['Primera compra'], notas: [{ autor: 'Sistema', fecha: 'Hoy', texto: 'Llegó del anuncio «Colchón · Navidad».' }] },
  2: {
    dni: '28.456.120', direccion: 'Av. Rivadavia 2140', diaCobro: 'Sábado', etiquetas: ['Cliente', 'Recomienda'],
    compras: [{ producto: 'Juego de sábanas', fecha: 'Mar 2026', cuotas: 6, pagadas: 6, valor: 6000, atrasadas: 0 }],
    notas: [{ autor: 'Malena', fecha: 'Hoy 09:32', texto: 'Quiere pagar 8 mil por semana. Ofrecerle 12 cuotas.' }],
  },
  3: {
    dni: '17.902.334', direccion: 'Calle 9 de Julio 455', diaCobro: 'Jueves', etiquetas: ['Cliente'],
    compras: [
      { producto: 'Juego de ollas', fecha: 'Dic 2026', cuotas: 12, pagadas: 1, valor: 10000, atrasadas: 0 },
      { producto: 'Ventilador de pie', fecha: 'Ene 2026', cuotas: 10, pagadas: 10, valor: 8000, atrasadas: 0 },
    ],
  },
  4: {
    dni: '35.118.907', direccion: 'Pasaje Los Aromos 12', diaCobro: 'Lunes', etiquetas: ['Cliente'],
    compras: [{ producto: 'Acolchado', fecha: 'Sep 2026', cuotas: 8, pagadas: 4, valor: 9000, atrasadas: 2 }],
    notas: [{ autor: 'Lucas', fecha: 'Ayer', texto: 'Debe 2 cuotas del acolchado. Antes de venderle, que se ponga al día.' }],
  },
  6: { dni: '30.551.876', direccion: 'Belgrano 980', diaCobro: 'Martes', etiquetas: ['Cliente'] },
  7: { dni: '22.340.115', direccion: 'Sarmiento 77', diaCobro: 'Viernes', etiquetas: ['Cliente'] },
};

// Cuánto hace que escribió el cliente, según la hora del último mensaje de ejemplo.
const HORA = 3600_000;
const haceCuanto = (hora: string) => (/^\d/.test(hora) ? 2 * HORA : hora === 'Ayer' ? 20 * HORA : 72 * HORA);
const ultimoDelCliente = (c: Chat) => [...c.mensajes].reverse().find((m) => m.de === 'cliente');

export const CHATS: Chat[] = BASE.map((c) => ({
  ...c,
  ...FICHAS[c.id],
  ultimoCliente: Date.now() - haceCuanto(ultimoDelCliente(c)?.hora ?? ''),
}));

// Cómo viene pagando, según sus compras anteriores.
export function comoPaga(compras: Compra[] = []): 'Atrasado' | 'Buen pagador' | 'Cliente nuevo' {
  if (compras.some((c) => c.atrasadas > 0)) return 'Atrasado';
  return compras.length ? 'Buen pagador' : 'Cliente nuevo';
}
