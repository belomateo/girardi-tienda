import { MENSAJE_GENERAL, PRODUCTOS, mensajeCompra, plata, valorCuota, whatsapp } from './productos';

const BENEFICIOS = [
  ['credit_card_off', 'Sin tarjeta', 'No necesitás tarjeta ni banco.'],
  ['calendar_month', 'Cuotas semanales', 'Pagás de a poco, cada semana.'],
  ['local_shipping', 'Te lo llevamos', 'Lo recibís en tu casa.'],
  ['home', 'Pagás en tu puerta', 'El cobrador pasa por tu casa.'],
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
  ['¿Cómo hago el pedido?', 'Tocás «Comprar por WhatsApp» en el producto que te gusta. No se paga nada en la web.'],
];

function Wa({ texto, children, className }: { texto: string; children: React.ReactNode; className: string }) {
  return (
    <a className={className} href={whatsapp(texto)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function App() {
  return (
    <>
      <div className="aviso">Comprás por WhatsApp · Cuotas semanales sin tarjeta · Pagás en tu puerta</div>

      <header className="cabecera">
        <img src="assets/logo-light.png" alt="Girardi — Productos para el hogar" />
        <Wa texto={MENSAJE_GENERAL} className="boton chico">WhatsApp</Wa>
      </header>

      <section className="portada">
        <h1>Todo para tu casa, en cuotas y sin tarjeta</h1>
        <p>Elegí, pedilo por WhatsApp y te lo llevamos. Las cuotas las pagás en tu puerta.</p>
        <div className="acciones">
          <a className="boton" href="#productos">Ver productos</a>
          <Wa texto={MENSAJE_GENERAL} className="boton claro">Consultar por WhatsApp</Wa>
        </div>
      </section>

      <ul className="beneficios">
        {BENEFICIOS.map(([icono, titulo, texto]) => (
          <li key={titulo}>
            <span className="ic icono" aria-hidden>{icono}</span>
            <strong>{titulo}</strong>
            <small>{texto}</small>
          </li>
        ))}
      </ul>

      <main className="tienda" id="productos">
        <h2 className="titulo">Nuestros productos</h2>
        <ul className="grilla">
          {PRODUCTOS.map((p) => (
            <li key={p.id} className="tarjeta">
              <img className="foto" src={`productos/${p.foto}.jpg`} alt={p.nombre} loading="lazy" />
              <h3>{p.nombre}</h3>
              <p className="cuota">
                {p.cuotas} cuotas semanales de <strong>{plata(valorCuota(p))}</strong>
              </p>
              <p className="total">Total {plata(p.precio)} · sin tarjeta</p>
              <Wa texto={mensajeCompra(p)} className="boton">Comprar por WhatsApp</Wa>
            </li>
          ))}
        </ul>
      </main>

      <section className="bloque">
        <h2 className="titulo">¿Cómo comprás?</h2>
        <ol className="pasos">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo}>
              <span className="numero">{i + 1}</span>
              <strong>{titulo}</strong>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bloque">
        <h2 className="titulo">Preguntas frecuentes</h2>
        <div className="preguntas">
          {PREGUNTAS.map(([pregunta, respuesta]) => (
            <details key={pregunta}>
              <summary>{pregunta}</summary>
              <p>{respuesta}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="pie">
        <img src="assets/logo-light.png" alt="" />
        <p>¿Dudas? Escribinos y te respondemos.</p>
        <Wa texto={MENSAJE_GENERAL} className="boton">Hablar por WhatsApp</Wa>
      </footer>

      <Wa texto={MENSAJE_GENERAL} className="flotante">
        <span className="ic" aria-hidden>chat</span>
        <span className="oculto">Hablar por WhatsApp</span>
      </Wa>
    </>
  );
}
