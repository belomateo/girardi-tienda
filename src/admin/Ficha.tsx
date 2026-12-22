import { useState } from 'react';
import { plata, valorCuota } from '../productos';
import { AGENTES, DIAS, ETAPAS, STOCK, comoPaga, cuotasPara, type Chat, type Etapa } from './datos';

const PESTANAS = ['Datos', 'Compras', 'Notas'] as const;
const iniciales = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

// La ficha del cliente, a la derecha del chat.
export function Ficha({ chat, cambiar, volver }: { chat: Chat; cambiar: (c: Partial<Chat>) => void; volver: () => void }) {
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]>('Datos');
  const [nota, setNota] = useState('');
  const [etiqueta, setEtiqueta] = useState('');

  const stock = STOCK[chat.producto] ?? 0;
  const cuota = valorCuota(chat);
  const alcanza = chat.puedePagar >= cuota;
  const paga = comoPaga(chat.compras);
  const notas = chat.notas ?? [];
  const etiquetas = chat.etiquetas ?? [];

  const anotar = () => {
    if (!nota.trim()) return;
    const autor = chat.agente === 'Sin asignar' ? 'Vos' : chat.agente;
    cambiar({ notas: [{ autor, fecha: 'Recién', texto: nota.trim() }, ...notas] });
    setNota('');
  };

  const sumarEtiqueta = () => {
    const t = etiqueta.trim();
    if (t && !etiquetas.includes(t)) cambiar({ etiquetas: [...etiquetas, t] });
    setEtiqueta('');
  };

  return (
    <aside className="ficha">
      <button className="volver" onClick={volver}><span className="ic">arrow_back</span> Volver al chat</button>
      <div className="cabeza">
        <span className="avatar grande">{iniciales(chat.nombre)}</span>
        <strong>{chat.nombre}</strong>
        <small>{chat.telefono}</small>
        <span className={`paga ${paga === 'Atrasado' ? 'mal' : paga === 'Buen pagador' ? 'bien' : ''}`}>
          <span className="ic">{paga === 'Atrasado' ? 'warning' : paga === 'Buen pagador' ? 'verified' : 'person_add'}</span>
          {paga}
        </span>
      </div>

      <div className="pestanas" role="tablist">
        {PESTANAS.map((p) => (
          <button key={p} role="tab" aria-selected={p === pestana} className={p === pestana ? 'activa' : ''} onClick={() => setPestana(p)}>
            {p}
            {p === 'Compras' && chat.compras?.length ? <small>{chat.compras.length}</small> : null}
            {p === 'Notas' && notas.length ? <small>{notas.length}</small> : null}
          </button>
        ))}
      </div>

      {pestana === 'Datos' && (
        <div className="datos">
          <label className="campo">Nombre<input value={chat.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} /></label>
          <label className="campo">DNI<input value={chat.dni ?? ''} placeholder="Sin cargar" onChange={(e) => cambiar({ dni: e.target.value })} /></label>
          <label className="campo">Teléfono<input value={chat.telefono} onChange={(e) => cambiar({ telefono: e.target.value })} /></label>
          <label className="campo">Dirección<input value={chat.direccion ?? ''} placeholder="Sin cargar" onChange={(e) => cambiar({ direccion: e.target.value })} /></label>
          <div className="dos">
            <label className="campo">Zona<input value={chat.zona} onChange={(e) => cambiar({ zona: e.target.value })} /></label>
            <label className="campo">Día de cobro
              <select value={chat.diaCobro ?? ''} onChange={(e) => cambiar({ diaCobro: e.target.value })}>
                <option value="">A definir</option>
                {DIAS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <div className="etiquetas-ficha">
            {etiquetas.map((t) => (
              <span key={t}>{t}<button aria-label={`Quitar ${t}`} onClick={() => cambiar({ etiquetas: etiquetas.filter((x) => x !== t) })}>×</button></span>
            ))}
            <input value={etiqueta} placeholder="+ etiqueta" onChange={(e) => setEtiqueta(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sumarEtiqueta()} />
          </div>
        </div>
      )}

      {pestana === 'Compras' && (
        <div className="compras">
          {!chat.compras?.length && <p className="vacio-ficha">Todavía no compró en Girardi.</p>}
          {chat.compras?.map((c) => (
            <div key={c.producto + c.fecha} className={`compra ${c.atrasadas ? 'atrasada' : c.pagadas === c.cuotas ? 'pagada' : ''}`}>
              <div className="fila-compra">
                <strong>{c.producto}</strong>
                <span>{c.atrasadas ? `${c.atrasadas} atrasada${c.atrasadas > 1 ? 's' : ''}` : c.pagadas === c.cuotas ? 'Pagada' : 'Al día'}</span>
              </div>
              <small>{c.fecha} · {c.cuotas} cuotas de {plata(c.valor)}</small>
              <div className="avance"><i style={{ width: `${(c.pagadas / c.cuotas) * 100}%` }} /></div>
              <small>{c.pagadas} de {c.cuotas} pagadas · debe {plata((c.cuotas - c.pagadas) * c.valor)}</small>
            </div>
          ))}
        </div>
      )}

      {pestana === 'Notas' && (
        <div className="notas">
          <textarea value={nota} rows={3} placeholder="Nota interna: el cliente no la ve" onChange={(e) => setNota(e.target.value)} />
          <button className="anotar" onClick={anotar} disabled={!nota.trim()}>Guardar nota</button>
          {notas.length === 0 && <p className="vacio-ficha">Sin notas todavía.</p>}
          {notas.map((n, i) => (
            <div key={i} className="nota">
              <p>{n.texto}</p>
              <small>{n.autor} · {n.fecha}</small>
            </div>
          ))}
        </div>
      )}

      <h2>De dónde llegó</h2>
      <p className="dato">
        <span className="ic">{chat.anuncio ? 'campaign' : chat.origen === 'Instagram' ? 'photo_camera' : 'language'}</span>
        {chat.origen}
        {chat.anuncio && <em>{chat.anuncio}</em>}
      </p>

      <h2>Qué quiere</h2>
      <div className="producto">
        <strong>{chat.producto}</strong>
        <span className={stock === 0 ? 'stock sin' : stock < 5 ? 'stock poco' : 'stock'}>
          {stock === 0 ? 'Sin stock' : `${stock} en depósito`}
        </span>
        <p>{chat.cuotas} cuotas de {plata(cuota)} · total {plata(chat.precio)}</p>
      </div>

      <h2>Cuánto puede pagar</h2>
      <div className={alcanza ? 'pago ok' : 'pago'}>
        <strong>{plata(chat.puedePagar)} por semana</strong>
        <p>{alcanza ? 'Le alcanza para el plan que pidió.' : `No le alcanza: ofrecele ${cuotasPara(chat.precio, chat.puedePagar)} cuotas.`}</p>
      </div>

      <h2>Seguimiento</h2>
      <div className="dos">
        <label className="campo">Etapa
          <select value={chat.etapa} onChange={(e) => cambiar({ etapa: e.target.value as Etapa })}>
            {ETAPAS.map((e) => <option key={e}>{e}</option>)}
          </select>
        </label>
        <label className="campo">Agente
          <select value={chat.agente} onChange={(e) => cambiar({ agente: e.target.value })}>
            {AGENTES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>

      <button className="vender" disabled={stock === 0 || chat.etapa === 'Vendido'} onClick={() => cambiar({ etapa: 'Vendido', entrega: 'Para entregar' })}>
        <span className="ic">sell</span> {chat.etapa === 'Vendido' ? 'Ya es venta' : 'Pasar a venta'}
      </button>
    </aside>
  );
}
