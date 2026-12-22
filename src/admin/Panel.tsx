import { useEffect, useState } from 'react';
import { leerConsultas } from '../demo';
import { Ficha } from './Ficha';
import { CHATS, ETAPAS, chatDeConsulta, type Chat } from './datos';
import { Agentes, Inicio, Interesados, Metricas, Pedidos, Stock, type Vista } from './Vistas';

const MENU: [string, Vista][] = [
  ['space_dashboard', 'Inicio'],
  ['chat', 'Bandeja'],
  ['filter_alt', 'Interesados'],
  ['local_shipping', 'Pedidos'],
  ['inventory_2', 'Stock'],
  ['support_agent', 'Agentes'],
  ['monitoring', 'Métricas'],
];

const RESPUESTAS = [
  'Hola! Gracias por escribirnos. Sí, llegamos a tu zona.',
  '¿Qué día de la semana te queda bien que pase el cobrador?',
  '¿Me pasás tu dirección para coordinar la entrega?',
];

const FILTROS = ['Todos', 'Sin leer', ...ETAPAS] as const;

const iniciales = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
const ultimo = (c: Chat) => c.mensajes[c.mensajes.length - 1]!;

export function Panel() {
  // Las consultas que llegaron desde la tienda van arriba de todo, como en WhatsApp.
  const [chats, setChats] = useState(() => [...leerConsultas().reverse().map(chatDeConsulta), ...CHATS]);
  const [abierto, setAbierto] = useState(() => chats[0]!.id);
  const [vista, setVista] = useState<Vista>(location.hash === '#bandeja' ? 'Bandeja' : 'Inicio');

  // Si la tienda está abierta en otra pestaña, lo nuevo aparece sin recargar.
  useEffect(() => {
    const alLlegar = () =>
      setChats((cs) => {
        const nuevos = leerConsultas().filter((c) => !cs.some((x) => x.id === c.id)).map(chatDeConsulta);
        return [...nuevos.reverse(), ...cs];
      });
    window.addEventListener('storage', alLlegar);
    return () => window.removeEventListener('storage', alLlegar);
  }, []);
  const cambiarChat = (id: number, cambios: Partial<Chat>) =>
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, ...cambios } : c)));
  const irAlChat = (id: number) => {
    setAbierto(id);
    cambiarChat(id, { sinLeer: 0 });
    setVista('Bandeja');
  };
  const props = { chats, irAlChat, cambiarChat };

  return (
    <div className={vista === 'Bandeja' ? 'panel' : 'panel ancho'}>
      <nav className="riel">
        <a href="./" title="Ver la tienda"><img src="assets/icono-192.png" alt="Girardi" /></a>
        {MENU.map(([icono, nombre]) => (
          <button key={nombre} className={nombre === vista ? 'activo' : ''} title={nombre} onClick={() => setVista(nombre)}>
            <span className="ic">{icono}</span>
            <small>{nombre}</small>
            {nombre === 'Bandeja' && chats.some((c) => c.sinLeer) && <i className="punto" />}
          </button>
        ))}
      </nav>
      {vista === 'Bandeja' && <Bandeja chats={chats} setChats={setChats} abierto={abierto} setAbierto={setAbierto} />}
      {vista === 'Inicio' && <Inicio {...props} />}
      {vista === 'Interesados' && <Interesados {...props} />}
      {vista === 'Pedidos' && <Pedidos {...props} />}
      {vista === 'Stock' && <Stock {...props} />}
      {vista === 'Agentes' && <Agentes {...props} />}
      {vista === 'Métricas' && <Metricas {...props} />}
    </div>
  );
}

type PropsBandeja = {
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  abierto: number;
  setAbierto: (id: number) => void;
};

function Bandeja({ chats, setChats, abierto, setAbierto }: PropsBandeja) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>('Todos');
  const [busca, setBusca] = useState('');
  const [texto, setTexto] = useState('');
  // En el celular se ve un panel por vez, como en WhatsApp: la lista, el chat o la ficha.
  const [paso, setPaso] = useState<'lista' | 'chat' | 'ficha'>(location.hash === '#bandeja' ? 'chat' : 'lista');

  const chat = chats.find((c) => c.id === abierto)!;
  const cambiar = (cambios: Partial<Chat>) =>
    setChats((cs) => cs.map((c) => (c.id === abierto ? { ...c, ...cambios } : c)));

  const visibles = chats.filter(
    (c) =>
      (filtro === 'Todos' || (filtro === 'Sin leer' ? c.sinLeer > 0 : c.etapa === filtro)) &&
      c.nombre.toLowerCase().includes(busca.toLowerCase()),
  );

  const abrir = (id: number) => {
    setAbierto(id);
    setPaso('chat');
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, sinLeer: 0 } : c)));
  };

  const enviar = (t: string) => {
    if (!t.trim()) return;
    const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    cambiar({ mensajes: [...chat.mensajes, { de: 'agente', texto: t.trim(), hora }] });
    setTexto('');
  };

  return (
    <div className={`bandeja paso-${paso}`}>
      <section className="lista">
        <header>
          <h1>Chats</h1>
          <span className="ic gris">edit_square</span>
        </header>
        <label className="buscar">
          <span className="ic">search</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar un chat" />
        </label>
        <div className="filtros">
          {FILTROS.map((f) => (
            <button key={f} className={f === filtro ? 'activo' : ''} onClick={() => setFiltro(f)}>
              {f}
            </button>
          ))}
        </div>
        <ul>
          {visibles.map((c) => (
            <li key={c.id} className={c.id === abierto ? 'abierto' : ''} onClick={() => abrir(c.id)}>
              <span className="avatar">{iniciales(c.nombre)}</span>
              <div className="medio">
                <div className="fila">
                  <strong>{c.nombre}</strong>
                  <small className={c.sinLeer ? 'verde' : ''}>{ultimo(c).hora}</small>
                </div>
                <div className="fila">
                  <p>
                    {ultimo(c).de === 'agente' && <span className="ic tilde">done_all</span>}
                    {ultimo(c).texto}
                  </p>
                  {c.sinLeer > 0 && <span className="globo">{c.sinLeer}</span>}
                </div>
                <div className="etiquetas">
                  <span className={`etapa ${c.etapa}`}>{c.etapa}</span>
                  {c.anuncio && <span className="anuncio">Anuncio</span>}
                </div>
              </div>
            </li>
          ))}
          {visibles.length === 0 && <li className="vacio">No hay chats acá.</li>}
        </ul>
      </section>

      <section className="conversacion">
        <header>
          <button className="volver" aria-label="Volver a los chats" onClick={() => setPaso('lista')}><span className="ic">arrow_back</span></button>
          <span className="avatar">{iniciales(chat.nombre)}</span>
          <button className="quien" onClick={() => setPaso('ficha')} title="Ver la ficha">
            <strong>{chat.nombre}</strong>
            <small>{chat.telefono}</small>
          </button>
          <span className="atiende">
            <span className="ic">support_agent</span> {chat.agente}
          </span>
          <button className="ver-ficha" aria-label="Ver la ficha" onClick={() => setPaso('ficha')}><span className="ic">badge</span></button>
        </header>
        <div className="mensajes">
          <span className="fecha">HOY</span>
          {chat.mensajes.map((m, i) => (
            <div key={i} className={`burbuja ${m.de}`}>
              {m.texto}
              <small>
                {m.hora} {m.de === 'agente' && <span className="ic tilde azul">done_all</span>}
              </small>
            </div>
          ))}
        </div>
        <div className="rapidas">
          {RESPUESTAS.map((r) => (
            <button key={r} onClick={() => enviar(r)}>{r}</button>
          ))}
        </div>
        <form className="escribir" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
          <span className="ic gris">mood</span>
          <span className="ic gris">attach_file</span>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribí un mensaje" />
          <button className="enviar" aria-label="Enviar"><span className="ic">send</span></button>
        </form>
      </section>

      <Ficha key={chat.id} chat={chat} cambiar={cambiar} volver={() => setPaso('chat')} />
    </div>
  );
}
