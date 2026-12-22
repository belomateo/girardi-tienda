import { PRODUCTOS, plata, valorCuota } from '../productos';
import { ENTREGAS, ETAPAS, STOCK, type Chat, type Entrega } from './datos';

export type Vista = 'Inicio' | 'Bandeja' | 'Interesados' | 'Pedidos' | 'Stock' | 'Agentes' | 'Métricas';
type Props = { chats: Chat[]; irAlChat: (id: number) => void; cambiarChat: (id: number, c: Partial<Chat>) => void };

const abiertos = (cs: Chat[]) => cs.filter((c) => c.etapa === 'Nuevo' || c.etapa === 'Negociando');
const vendidos = (cs: Chat[]) => cs.filter((c) => c.etapa === 'Vendido');
const porcentaje = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function Encabezado({ titulo, bajada }: { titulo: string; bajada: string }) {
  return (
    <header className="encabezado">
      <h1>{titulo}</h1>
      <p>{bajada}</p>
    </header>
  );
}

function Numero({ icono, valor, texto }: { icono: string; valor: string | number; texto: string }) {
  return (
    <div className="numero-kpi">
      <span className="ic">{icono}</span>
      <strong>{valor}</strong>
      <small>{texto}</small>
    </div>
  );
}

export function Inicio({ chats, irAlChat }: Props) {
  const ventas = vendidos(chats);
  const pendientes = chats.filter((c) => c.sinLeer > 0 || c.agente === 'Sin asignar');
  return (
    <main className="vista">
      <Encabezado titulo="Buen día" bajada="Lo que pasa hoy en la tienda y en WhatsApp." />
      <div className="kpis">
        <Numero icono="chat" valor={chats.filter((c) => c.sinLeer).length} texto="chats sin leer" />
        <Numero icono="filter_alt" valor={abiertos(chats).length} texto="interesados abiertos" />
        <Numero icono="sell" valor={ventas.length} texto="ventas cerradas" />
        <Numero icono="payments" valor={plata(ventas.reduce((t, c) => t + c.precio, 0))} texto="vendido en total" />
      </div>
      <section className="caja">
        <h2>Para atender ahora</h2>
        {pendientes.length === 0 && <p className="suave">Nada pendiente.</p>}
        {pendientes.map((c) => (
          <button key={c.id} className="renglon" onClick={() => irAlChat(c.id)}>
            <strong>{c.nombre}</strong>
            <span>{c.producto}</span>
            <span className={`etapa ${c.etapa}`}>{c.etapa}</span>
            <span className="suave">{c.agente === 'Sin asignar' ? 'Sin agente' : `${c.sinLeer} sin leer`}</span>
            <span className="ic">chevron_right</span>
          </button>
        ))}
      </section>
    </main>
  );
}

export function Interesados({ chats, irAlChat }: Props) {
  return (
    <main className="vista">
      <Encabezado titulo="Interesados" bajada="Cada persona que escribió, según en qué etapa está. Tocá una para abrir el chat." />
      <div className="tablero">
        {ETAPAS.map((e) => {
          const deEsta = chats.filter((c) => c.etapa === e);
          return (
            <section key={e} className="columna">
              <h2>
                <span className={`etapa ${e}`}>{e}</span> <small>{deEsta.length}</small>
              </h2>
              {deEsta.map((c) => (
                <button key={c.id} className="tarjeta-int" onClick={() => irAlChat(c.id)}>
                  <strong>{c.nombre}</strong>
                  <span>{c.producto}</span>
                  <span className="suave">{plata(c.precio)} · {c.zona}</span>
                  <span className="pie-int">
                    <span className="ic">{c.anuncio ? 'campaign' : 'language'}</span> {c.anuncio ?? c.origen}
                    <em>{c.agente}</em>
                  </span>
                </button>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}

export function Pedidos({ chats, irAlChat, cambiarChat }: Props) {
  const ventas = vendidos(chats);
  return (
    <main className="vista">
      <Encabezado titulo="Pedidos" bajada="Las ventas cerradas por WhatsApp y su entrega." />
      <div className="kpis">
        {ENTREGAS.map((e) => (
          <Numero key={e} icono={e === 'Entregado' ? 'check_circle' : e === 'En camino' ? 'local_shipping' : 'inventory'} valor={ventas.filter((c) => c.entrega === e).length} texto={e.toLowerCase()} />
        ))}
      </div>
      <div className="caja">
        <table className="tabla">
          <thead>
            <tr><th>N°</th><th>Cliente</th><th>Producto</th><th>Plan</th><th>Zona</th><th>Agente</th><th>Entrega</th><th /></tr>
          </thead>
          <tbody>
            {ventas.map((c) => (
              <tr key={c.id}>
                <td data-label="N°" className="suave">#{1000 + c.id}</td>
                <td data-label="Cliente"><strong>{c.nombre}</strong></td>
                <td data-label="Producto">{c.producto}</td>
                <td data-label="Plan">{c.cuotas} × {plata(valorCuota(c))}</td>
                <td data-label="Zona">{c.zona}</td>
                <td data-label="Agente">{c.agente}</td>
                <td data-label="Entrega">
                  <select value={c.entrega} onChange={(e) => cambiarChat(c.id, { entrega: e.target.value as Entrega })}>
                    {ENTREGAS.map((e) => <option key={e}>{e}</option>)}
                  </select>
                </td>
                <td><button className="icono-btn" title="Abrir chat" onClick={() => irAlChat(c.id)}><span className="ic">chat</span></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function Stock({ chats }: Props) {
  return (
    <main className="vista">
      <Encabezado titulo="Stock" bajada="Lo mismo que hay en el depósito del sistema de Girardi, y cuánta gente lo pide." />
      <div className="caja">
        <table className="tabla">
          <thead>
            <tr><th /><th>Producto</th><th>Precio</th><th>Plan en la web</th><th>En depósito</th><th>Interesados</th><th>Vendidos</th></tr>
          </thead>
          <tbody>
            {PRODUCTOS.map((p) => {
              const hay = STOCK[p.nombre] ?? 0;
              const deEste = chats.filter((c) => c.producto === p.nombre);
              return (
                <tr key={p.id}>
                  <td><img className="miniatura" src={`productos/${p.foto}.jpg`} alt="" /></td>
                  <td data-label="Producto"><strong>{p.nombre}</strong></td>
                  <td data-label="Precio">{plata(p.precio)}</td>
                  <td data-label="Plan en la web">{p.cuotas} cuotas</td>
                  <td data-label="En depósito"><span className={hay === 0 ? 'stock sin' : hay < 5 ? 'stock poco' : 'stock'}>{hay === 0 ? 'Sin stock' : hay}</span></td>
                  <td data-label="Interesados">{abiertos(deEste).length}</td>
                  <td data-label="Vendidos">{vendidos(deEste).length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function Agentes({ chats }: Props) {
  const nombres = [...new Set(chats.map((c) => c.agente))].filter((a) => a !== 'Sin asignar');
  const sinAgente = chats.filter((c) => c.agente === 'Sin asignar').length;
  return (
    <main className="vista">
      <Encabezado titulo="Agentes" bajada={`Quién atiende cada chat. ${sinAgente} chat(s) esperando agente.`} />
      <div className="grilla-agentes">
        {nombres.map((a) => {
          const suyos = chats.filter((c) => c.agente === a);
          const v = vendidos(suyos).length;
          return (
            <section key={a} className="caja agente">
              <span className="avatar grande">{a[0]}</span>
              <strong>{a}</strong>
              <span className="en-linea">En línea</span>
              <div className="kpis chicos">
                <Numero icono="chat" valor={abiertos(suyos).length} texto="abiertos" />
                <Numero icono="sell" valor={v} texto="vendidos" />
                <Numero icono="percent" valor={`${porcentaje(v, suyos.length)}%`} texto="cierre" />
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

export function Metricas({ chats }: Props) {
  const fuentes = [...new Set(chats.map((c) => c.anuncio ?? c.origen))].map((f) => {
    const deEsta = chats.filter((c) => (c.anuncio ?? c.origen) === f);
    const v = vendidos(deEsta);
    return { f, consultas: deEsta.length, ventas: v.length, plata: v.reduce((t, c) => t + c.precio, 0) };
  });
  const tope = Math.max(...fuentes.map((x) => x.consultas));
  return (
    <main className="vista">
      <Encabezado titulo="Métricas" bajada="De qué anuncio o canal llega cada consulta, y cuántas terminan en venta." />
      <div className="kpis">
        <Numero icono="forum" valor={chats.length} texto="consultas" />
        <Numero icono="sell" valor={vendidos(chats).length} texto="ventas" />
        <Numero icono="percent" valor={`${porcentaje(vendidos(chats).length, chats.length)}%`} texto="de consultas a ventas" />
      </div>
      <section className="caja">
        <h2>Por anuncio o canal</h2>
        {fuentes.map((x) => (
          <div key={x.f} className="barra-fila">
            <span>{x.f}</span>
            <div className="barra">
              <i style={{ width: `${(x.consultas / tope) * 100}%` }} />
              <b style={{ width: `${(x.ventas / tope) * 100}%` }} />
            </div>
            <small>{x.ventas} de {x.consultas} · {plata(x.plata)}</small>
          </div>
        ))}
        <p className="suave leyenda"><i /> consultas <b /> ventas</p>
      </section>
    </main>
  );
}
