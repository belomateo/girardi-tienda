import { useState } from 'react';
import { guardarConsulta, type Consulta } from './demo';
import {
  CATEGORIAS, DEMO, MENSAJE_GENERAL, PRODUCTOS, mensajeCompra, plata, valorCuota, whatsapp,
  type Categoria, type Producto,
} from './productos';

// El anuncio de Meta del que llegó (los anuncios apuntan a la tienda con ?utm_campaign=...).
const REF = new URLSearchParams(location.search).get('utm_campaign');

const CONFIANZA = [
  ['credit_card_off', 'Sin tarjeta', 'ni banco'],
  ['calendar_month', 'Cuotas', 'semanales'],
  ['local_shipping', 'Te lo llevamos', 'a tu casa'],
  ['door_front', 'Pagás en', 'tu puerta'],
];

const CINTA = ['Llevátelo sin tarjeta', 'Cuotas que entran en tu semana', 'Pedilo por WhatsApp', 'Te lo llevamos a casa', 'Pagás en tu puerta'];

const PUNTOS = [
  ['Para 2 plazas', 'Medida estándar, entra en cualquier cama doble.'],
  ['12 cuotas semanales', 'De a poco y sin tarjeta: el cobrador pasa por tu casa.'],
  ['Te lo llevamos', 'Coordinamos el día de entrega por WhatsApp.'],
  ['Atención directa', 'Hablás con una persona de Girardi, no con un robot.'],
];

const PASOS = [
  ['Elegí', 'Mirá los productos y tocá «Comprar por WhatsApp».'],
  ['Escribinos', 'Se abre WhatsApp con tu pedido listo. Lo mandás y te respondemos.'],
  ['Recibilo', 'Te lo llevamos y las cuotas las pagás en tu puerta.'],
];

const PREGUNTAS = [
  ['¿Necesito tarjeta de crédito?', 'No. Comprás en cuotas sin tarjeta: las pagás en efectivo cuando el cobrador pasa por tu casa.'],
  ['¿Cada cuánto pago?', 'Una cuota por semana. En cada producto ves cuántas son y de cuánto.'],
  ['¿Llegan a mi zona?', 'Escribinos por WhatsApp con tu dirección y te confirmamos.'],
  ['¿Cómo hago el pedido?', 'Tocás «Comprar por WhatsApp» en el producto que te gusta. En la web no se paga nada.'],
  ['¿Me puedo arrepentir?', 'Sí, tenés 10 días desde que lo recibís para arrepentirte, como dice la ley.'],
];

const ANIO = new Date().getFullYear();

function Ic({ n }: { n: string }) {
  return <span className="ic" aria-hidden>{n}</span>;
}

export function App() {
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [enviada, setEnviada] = useState<Consulta | null>(null);
  const [abierta, setAbierta] = useState(0);

  const visibles = categoria ? PRODUCTOS.filter((p) => p.categoria === categoria) : PRODUCTOS;

  // En la demo (número de mentira) no se abre WhatsApp: se muestra cómo le llega a Girardi.
  const comprar = (p: Producto) => (e: React.MouseEvent) => {
    if (!DEMO) return;
    e.preventDefault();
    setEnviada(guardarConsulta(p, REF, mensajeCompra(p, REF)));
  };

  const elegir = (c: Categoria) => {
    setCategoria(c);
    document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div className="anuncio">Llevátelo hoy · Sin tarjeta, en cuotas semanales</div>

      <header className="cabecera">
        <a href="#productos" className="cab-ic" aria-label="Ver productos"><Ic n="menu" /></a>
        <img src="assets/logo-light.png" alt="Girardi — Productos para el hogar" />
        <a href={whatsapp(MENSAJE_GENERAL)} className="cab-ic" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Ic n="chat" /></a>
      </header>

      <section className="portada">
        <p className="ceja">Sin tarjeta · Sin banco · Sin vueltas</p>
        <h1>Equipá tu casa hoy y pagalo de a poco</h1>
        <p className="bajada">Elegí, escribinos y te lo llevamos. Pagás una cuota chica por semana, en tu puerta.</p>
        <a className="pildora clara" href="#productos">Quiero ver los productos</a>
        <small>Lo pedís por WhatsApp en 2 minutos</small>
        <img src="productos/colchon.jpg" alt="Colchón de 2 plazas" />
      </section>

      <ul className="confianza">
        {CONFIANZA.map(([i, a, b]) => (
          <li key={a}><Ic n={i!} /><span><strong>{a}</strong> {b}</span></li>
        ))}
      </ul>

      <div className="cinta" aria-hidden>
        <div>
          {[...CINTA, ...CINTA, ...CINTA].map((t, i) => (
            <span key={i}>{t} <Ic n="star" /></span>
          ))}
        </div>
      </div>

      <main id="productos" className="seccion">
        <div className="titulo-fila">
          <h2>{categoria ?? 'Los más pedidos'}</h2>
          {categoria ? (
            <button className="pildora borde" onClick={() => setCategoria(null)}>Ver todos</button>
          ) : (
            <a className="pildora borde" href="#categorias">Categorías</a>
          )}
        </div>
        <ul className="carrusel">
          {visibles.map((p) => (
            <li key={p.id} className="tarjeta">
              <div className="foto">
                <img src={`productos/${p.foto}.jpg`} alt={p.nombre} loading="lazy" />
                <span className="sello"><Ic n="local_shipping" /> Te lo llevamos</span>
              </div>
              <div className="cuerpo">
                <span className="etiqueta-roja">SIN TARJETA</span>
                <h3>{p.nombre}</h3>
                <p className="cuota"><strong>{p.cuotas} x {plata(valorCuota(p))}</strong> semanales</p>
                <p className="total">Total {plata(p.precio)}</p>
                <a className="comprar" href={whatsapp(mensajeCompra(p, REF))} target="_blank" rel="noopener noreferrer" onClick={comprar(p)}>
                  Comprar por WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      </main>

      <section id="categorias" className="seccion">
        <h2 className="grande">Comprá por categoría</h2>
        <p className="bajada-sec">Elegí por ambiente y llevate todo en cuotas.</p>
        <div className="categorias">
          {CATEGORIAS.map(([c, foto]) => (
            <button key={c} className="categoria" onClick={() => elegir(c)}>
              <img src={`productos/${foto}.jpg`} alt="" loading="lazy" />
              <span>{c}</span>
              <i><Ic n="arrow_forward" /></i>
            </button>
          ))}
        </div>
      </section>

      <section className="destacado">
        <div className="foto-dest">
          <img src="productos/colchon.jpg" alt="Colchón de 2 plazas" loading="lazy" />
          <span className="chip"><strong>12</strong> cuotas de {plata(valorCuota(PRODUCTOS[0]!))}</span>
        </div>
        <p className="ceja oscura">El más pedido</p>
        <h2 className="grande ciruela">Dormí como merecés, desde la primera noche.</h2>
        <ol className="puntos">
          {PUNTOS.map(([t, d], i) => (
            <li key={t}>
              <span>0{i + 1}</span>
              <div><strong>{t}</strong><p>{d}</p></div>
            </li>
          ))}
        </ol>
        <a className="pildora oscura" href={whatsapp(mensajeCompra(PRODUCTOS[0]!, REF))} target="_blank" rel="noopener noreferrer" onClick={comprar(PRODUCTOS[0]!)}>
          Quiero este colchón →
        </a>
      </section>

      <section className="banda">
        <h2 className="grande">Renová tu casa sin esperar a juntar la plata</h2>
        <p>Cuotas semanales que entran en tu bolsillo. Elegí por dónde empezar:</p>
        <div className="chips">
          {CATEGORIAS.map(([c]) => (
            <button key={c} onClick={() => elegir(c)}>{c}</button>
          ))}
        </div>
      </section>

      <section className="seccion">
        <h2 className="grande">Tenerlo es así de fácil</h2>
        <ol className="pasos">
          {PASOS.map(([t, d], i) => (
            <li key={t}><span>{i + 1}</span><strong>{t}</strong><p>{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="nosotros">
        <p className="ceja oscura">Quiénes somos</p>
        <h2 className="grande ciruela">Quién está detrás de Girardi.</h2>
        <p>
          <strong>Somos Girardi, productos para el hogar.</strong> Llevamos lo que tu casa necesita puerta a
          puerta, en cuotas semanales y sin tarjeta.
        </p>
        <p>Nuestra idea siempre fue la misma: <strong>que equipar tu casa sea posible para todos.</strong></p>
        <a className="pildora oscura" href={whatsapp(MENSAJE_GENERAL)} target="_blank" rel="noopener noreferrer">Quiero comprar →</a>
      </section>

      <section className="seccion">
        <h2 className="grande ciruela">Preguntas frecuentes</h2>
        <div className="preguntas">
          {PREGUNTAS.map(([q, r], i) => (
            <div key={q} className={i === abierta ? 'pregunta abierta' : 'pregunta'}>
              <button onClick={() => setAbierta(i === abierta ? -1 : i)} aria-expanded={i === abierta}>
                {q} <i><Ic n={i === abierta ? 'close' : 'add'} /></i>
              </button>
              {i === abierta && <p>{r}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="cierre">
        <h2 className="grande">¿Qué le falta a tu casa?</h2>
        <p>Pedilo hoy por WhatsApp y empezá a disfrutarlo. Lo pagás de a poco, en tu puerta.</p>
        <a className="pildora clara" href="#productos">Elegir mi producto →</a>
      </section>

      <footer className="pie">
        <div className="marca">
          <img src="assets/logo-light.png" alt="Girardi — Productos para el hogar" />
          <a href={whatsapp(MENSAJE_GENERAL)} target="_blank" rel="noopener noreferrer"><Ic n="chat" /> Escribinos por WhatsApp</a>
        </div>
        <div className="col">
          <strong>Girardi</strong>
          <a href="#productos">Productos</a>
          <a href="#categorias">Categorías</a>
          <a href="#productos">Cómo comprar</a>
        </div>
        <div className="col">
          <strong>Ayuda</strong>
          <a href="#">Términos y condiciones</a>
          <a href="#">Política de privacidad</a>
          <a href={whatsapp('Hola Girardi! Quiero arrepentirme de una compra.')} target="_blank" rel="noopener noreferrer">Botón de arrepentimiento</a>
          <a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener noreferrer">
            Defensa de las y los consumidores
          </a>
        </div>
        <div className="col">
          <strong>Medios de pago</strong>
          <span>Efectivo en tu puerta, en cuotas semanales</span>
        </div>
        <small>© {ANIO} Girardi — Productos para el hogar. Todos los derechos reservados.</small>
      </footer>

      {DEMO && (
        <section className="demo-final">
          <p className="ceja">Demo · El sistema de ventas</p>
          <h2 className="grande">Cada consulta, convertida en venta.</h2>
          <p>
            Esto es lo que ve tu cliente. Del otro lado, cada «Comprar por WhatsApp» cae en un solo panel: sabés de
            qué anuncio vino, qué quiere y cuánto puede pagar, y lo llevás hasta la venta.
          </p>
          <a className="pildora clara" href="admin.html">Ver cómo se vende →</a>
        </section>
      )}

      {DEMO && (
        <a className="ver-sistema" href="admin.html">
          <Ic n="dashboard" /> Ver el sistema de ventas
        </a>
      )}

      <a className="flotante" href={whatsapp(MENSAJE_GENERAL)} target="_blank" rel="noopener noreferrer" aria-label="Hablar por WhatsApp">
        <Ic n="chat" />
      </a>

      {enviada && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setEnviada(null)}>
          <div className="ventana" onClick={(e) => e.stopPropagation()}>
            <header><Ic n="check_circle" /> ¡Pedido enviado por WhatsApp!</header>
            <p className="suave">Así le llega a Girardi:</p>
            <div className="chat-prev">
              <div className="burbuja-prev">{enviada.texto}<small>{enviada.hora}</small></div>
            </div>
            <a className="pildora oscura" href="admin.html#bandeja">Verlo en el panel de Girardi →</a>
            <button className="cerrar" onClick={() => setEnviada(null)}>Seguir mirando</button>
          </div>
        </div>
      )}
    </>
  );
}
