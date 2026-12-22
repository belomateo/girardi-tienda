import { useEffect, useRef, useState } from 'react';
import { leerConsultas } from '../demo';
import { Ficha } from './Ficha';
import { CHATS, ETAPAS, chatDeConsulta, type Chat, type Mensaje } from './datos';
import { PLANTILLAS, horaAhora, nuevoId, sonar, useSimulacion, ventanaAbierta } from './simulacion';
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
  'Te armo el plan en cuotas semanales, ¿te parece?',
];

const FILTROS = ['Todos', 'Sin leer', ...ETAPAS] as const;

const iniciales = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
const ultimo = (c: Chat) => c.mensajes[c.mensajes.length - 1]!;
const resumen = (m: Mensaje) => (m.tipo === 'foto' ? `Foto${m.texto ? ': ' + m.texto : ''}` : m.tipo === 'audio' ? `Audio (${m.duracion})` : m.texto);

type Aviso = { chat: Chat; texto: string };

export function Panel() {
  // Las consultas que llegaron desde la tienda van arriba de todo, como en WhatsApp.
  const [chats, setChats] = useState(() => [...leerConsultas().reverse().map(chatDeConsulta), ...CHATS]);
  const [abierto, setAbierto] = useState(() => chats[0]!.id);
  const [vista, setVista] = useState<Vista>(location.hash === '#bandeja' ? 'Bandeja' : 'Inicio');
  const [aviso, setAviso] = useState<Aviso | null>(null);

  // La simulación necesita saber qué chat está mirando el agente en este momento.
  const mirando = useRef<number | null>(null);
  mirando.current = vista === 'Bandeja' ? abierto : null;

  const { responder } = useSimulacion({
    setChats,
    abierto: () => mirando.current,
    avisar: (chat, texto) => {
      sonar();
      setAviso({ chat, texto });
    },
  });

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  // Como WhatsApp Web: la pestaña muestra cuántos chats sin leer hay.
  const sinLeer = chats.filter((c) => c.sinLeer > 0).length;
  useEffect(() => {
    document.title = `${sinLeer ? `(${sinLeer}) ` : ''}Girardi — Panel de ventas`;
  }, [sinLeer]);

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
    setAviso(null);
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
            {nombre === 'Bandeja' && sinLeer > 0 && <i className="punto" />}
          </button>
        ))}
      </nav>
      {vista === 'Bandeja' && <Bandeja chats={chats} setChats={setChats} abierto={abierto} setAbierto={setAbierto} responder={responder} />}
      {vista === 'Inicio' && <Inicio {...props} />}
      {vista === 'Interesados' && <Interesados {...props} />}
      {vista === 'Pedidos' && <Pedidos {...props} />}
      {vista === 'Stock' && <Stock {...props} />}
      {vista === 'Agentes' && <Agentes {...props} />}
      {vista === 'Métricas' && <Metricas {...props} />}

      {aviso && (
        <button className="aviso-msj" onClick={() => irAlChat(aviso.chat.id)}>
          <span className="avatar">{iniciales(aviso.chat.nombre)}</span>
          <span>
            <strong>{aviso.chat.nombre}</strong>
            <small>{aviso.texto === 'Audio' ? 'Audio' : aviso.texto}</small>
          </span>
          <span className="ic">chevron_right</span>
        </button>
      )}
    </div>
  );
}

type PropsBandeja = {
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  abierto: number;
  setAbierto: (id: number) => void;
  responder: (chat: Chat, msgId: number, texto: string, esPlantilla?: boolean) => void;
};

function Burbuja({ m }: { m: Mensaje }) {
  const tilde = m.estado === 'enviado' ? 'done' : 'done_all';
  return (
    <div className={`burbuja ${m.de} ${m.tipo ?? ''}`}>
      {m.tipo === 'plantilla' && <span className="rotulo"><span className="ic">description</span> Plantilla</span>}
      {m.tipo === 'auto' && <span className="rotulo"><span className="ic">smart_toy</span> Respuesta automática</span>}
      {m.tipo === 'foto' && <img src={`productos/${m.foto}.jpg`} alt="Foto que mandó el cliente" />}
      {m.tipo === 'audio' ? (
        <span className="audio">
          <span className="ic">play_arrow</span>
          <span className="onda" />
          <small>{m.duracion}</small>
        </span>
      ) : (
        m.texto
      )}
      <small className="pie-burbuja">
        {m.hora} {m.de === 'agente' && <span className={`ic tilde ${m.estado === 'leido' || !m.estado ? 'azul' : ''}`}>{tilde}</span>}
      </small>
    </div>
  );
}

function Bandeja({ chats, setChats, abierto, setAbierto, responder }: PropsBandeja) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>('Todos');
  const [busca, setBusca] = useState('');
  const [texto, setTexto] = useState('');
  const [plantillas, setPlantillas] = useState(false);
  // En el celular se ve un panel por vez, como en WhatsApp: la lista, el chat o la ficha.
  const [paso, setPaso] = useState<'lista' | 'chat' | 'ficha'>(location.hash === '#bandeja' ? 'chat' : 'lista');
  const fondo = useRef<HTMLDivElement>(null);

  const chat = chats.find((c) => c.id === abierto)!;
  const abierta = ventanaAbierta(chat);
  const cambiar = (cambios: Partial<Chat>) =>
    setChats((cs) => cs.map((c) => (c.id === abierto ? { ...c, ...cambios } : c)));

  // Siempre al último mensaje, como en WhatsApp.
  useEffect(() => {
    fondo.current?.scrollTo({ top: fondo.current.scrollHeight, behavior: 'smooth' });
  }, [chat.mensajes.length, chat.escribiendo, abierto]);

  const visibles = chats.filter(
    (c) =>
      (filtro === 'Todos' || (filtro === 'Sin leer' ? c.sinLeer > 0 : c.etapa === filtro)) &&
      c.nombre.toLowerCase().includes(busca.toLowerCase()),
  );

  const abrir = (id: number) => {
    setAbierto(id);
    setPaso('chat');
    setPlantillas(false);
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, sinLeer: 0 } : c)));
  };

  const mandar = (t: string, tipo?: Mensaje['tipo']) => {
    const id = nuevoId();
    cambiar({ mensajes: [...chat.mensajes, { de: 'agente', texto: t, hora: horaAhora(), id, tipo, estado: 'enviado' }] });
    responder(chat, id, t, tipo === 'plantilla');
  };

  const enviar = (t: string) => {
    if (!t.trim() || !abierta) return;
    mandar(t.trim());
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
                  {c.escribiendo ? (
                    <p className="escribe">escribiendo...</p>
                  ) : (
                    <p>
                      {ultimo(c).de === 'agente' && <span className={`ic tilde ${ultimo(c).estado === 'leido' || !ultimo(c).estado ? 'azul' : ''}`}>{ultimo(c).estado === 'enviado' ? 'done' : 'done_all'}</span>}
                      {resumen(ultimo(c))}
                    </p>
                  )}
                  {c.sinLeer > 0 && <span className="globo">{c.sinLeer}</span>}
                </div>
                <div className="etiquetas">
                  <span className={`etapa ${c.etapa}`}>{c.etapa}</span>
                  {c.anuncio && <span className="anuncio">Anuncio</span>}
                  {!ventanaAbierta(c) && <span className="cerrada">+24 h</span>}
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
            {chat.escribiendo ? <small className="escribe">escribiendo...</small> : <small>{chat.telefono}</small>}
          </button>
          <span className="atiende">
            <span className="ic">support_agent</span> {chat.agente}
          </span>
          <button className="ver-ficha" aria-label="Ver la ficha" onClick={() => setPaso('ficha')}><span className="ic">badge</span></button>
        </header>
        <div className="mensajes" ref={fondo}>
          <span className="fecha">HOY</span>
          {chat.mensajes.map((m, i) => <Burbuja key={m.id ?? i} m={m} />)}
          {chat.escribiendo && (
            <div className="burbuja cliente puntos-escribe" aria-label="Escribiendo">
              <i /><i /><i />
            </div>
          )}
        </div>

        {abierta ? (
          <div className="rapidas">
            {RESPUESTAS.map((r) => (
              <button key={r} onClick={() => enviar(r)}>{r}</button>
            ))}
          </div>
        ) : (
          <p className="ventana-cerrada">
            <span className="ic">schedule</span>
            <span>Pasaron más de 24 h desde el último mensaje del cliente. WhatsApp sólo deja mandar una <strong>plantilla aprobada</strong> (tiene costo).</span>
          </p>
        )}

        {plantillas && (
          <div className="menu-plantillas">
            <strong>Plantillas aprobadas por Meta</strong>
            {PLANTILLAS.map(([nombre, armar]) => (
              <button key={nombre} onClick={() => { mandar(armar(chat), 'plantilla'); setPlantillas(false); }}>
                <span>{nombre}</span>
                <small>{armar(chat)}</small>
              </button>
            ))}
          </div>
        )}

        <form className="escribir" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
          <button type="button" className={`ic boton-plantilla ${abierta ? '' : 'resalta'}`} title="Plantillas" onClick={() => setPlantillas(!plantillas)}>description</button>
          <span className="ic gris">attach_file</span>
          <input
            value={texto}
            disabled={!abierta}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={abierta ? 'Escribí un mensaje' : 'Ventana cerrada: usá una plantilla'}
          />
          <button className="enviar" aria-label="Enviar" disabled={!abierta}><span className="ic">send</span></button>
        </form>
      </section>

      <Ficha key={chat.id} chat={chat} cambiar={cambiar} volver={() => setPaso('chat')} />
    </div>
  );
}
