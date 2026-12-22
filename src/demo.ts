// Puente de la demo: la tienda deja la consulta en el navegador y el panel la levanta.
// shortcut: localStorage sólo conecta pestañas del mismo navegador; en serio, la consulta llega por la API de WhatsApp.
import type { Producto } from './productos';

export type Consulta = { id: number; producto: string; precio: number; cuotas: number; ref: string | null; texto: string; hora: string };
const CLAVE = 'girardi.demo.consultas';

export function leerConsultas(): Consulta[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as Consulta[];
  } catch {
    return [];
  }
}

export function guardarConsulta(p: Producto, ref: string | null, texto: string): Consulta {
  const previas = leerConsultas();
  const c: Consulta = {
    id: 1000 + previas.length + 1,
    producto: p.nombre, precio: p.precio, cuotas: p.cuotas, ref, texto,
    hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
  };
  localStorage.setItem(CLAVE, JSON.stringify([...previas, c]));
  return c;
}
