import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/albert-sans/wght.css'
import './medusa.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Ancla } from '../comun/Ancla.tsx'
import { Firma } from '../comun/Firma.tsx'
import { Imagen } from '../comun/Imagen.tsx'
import { useVisor } from '../comun/useVisor.tsx'
import { CONTACTO, whatsapp } from '../datos/contacto.ts'
import { BIOGRAFIA, ENCARGOS, MARCA, PRECIO_OBRA, TECNICAS_TEXTO } from '../datos/contenido.ts'
import { obra, TECNICAS } from '../datos/obras.ts'
import { Medusa } from './Medusa.tsx'
import s from './medusa.module.css'

const DESTACADAS = ['medusa-rosa', 'pez-de-nacar', 'pez-esmaltado', 'formas-en-fuga', 'estanque', 'pez-de-linea-rosa', 'sierra-roja'].map(obra)

function Pagina() {
  const { abrir, visor } = useVisor(DESTACADAS)
  return (
    <>
      <header className={s.cabecera}>
        <a href="#inicio" aria-label="DEBARRIO, inicio"><Firma /></a>
        <nav aria-label="Principal">
          <a href="#quien-soy">Quién soy</a>
          <a href="#que-hago">Qué hago</a>
          <a href="#obras">Obras</a>
          <a href="#encargos">Encargos</a>
          <a href="#contacto">Contacto</a>
        </nav>
      </header>
      <Medusa />
      <main>
        <section id="inicio" data-parada className={s.inicio}>
          <div className={s.lema}>
            <p>{MARCA.lema}</p>
            <a className={s.boton} href="#obras">Ver las obras</a>
          </div>
          <h1>{MARCA.nombre}</h1>
        </section>

        <section id="quien-soy" data-parada className={`${s.seccion} ${s.derecha}`}>
          <div className={s.columna}>
            <h2>Quién soy</h2>
            {BIOGRAFIA.map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>

        <section id="que-hago" data-parada className={s.seccion}>
          <div className={s.columna}>
            <h2>Qué hago</h2>
            <dl className={s.tecnicas}>
              {TECNICAS_TEXTO.map((t) => (
                <div key={t.id}><dt>{t.nombre}</dt><dd>{t.texto}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section id="obras" data-parada className={`${s.seccion} ${s.derecha} ${s.obras}`}>
          <h2>Obras destacadas</h2>
          <ul>
            {DESTACADAS.map((o, i) => (
              <li key={o.slug}>
                <button type="button" onClick={() => abrir(o)} aria-label={`Ampliar ${o.titulo}`}>
                  <Imagen obra={o} sizes="(max-width: 52rem) 80vw, 45vw" alt="" />
                </button>
                <p>
                  <strong>{o.titulo}</strong> {TECNICAS[o.tecnica]}
                  {i === 0 && '. Es la medusa que te acompaña por esta página'}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section id="encargos" data-parada className={s.seccion}>
          <div className={s.columna}>
            <h2>Pedidos y encargos</h2>
            <ul className={s.precios}>
              <li>
                <a href={whatsapp('Hola, DEBARRIO. Quiero comprar una obra original.')}>
                  <strong>Obra original</strong><b>{PRECIO_OBRA}</b>
                  <span>Elige tu obra y te contamos medidas, precio y envío.</span>
                </a>
              </li>
              {ENCARGOS.map((e) => (
                <li key={e.id}>
                  <a href={whatsapp(e.mensaje)}><strong>{e.nombre}</strong><b>{e.precio}</b><span>{e.texto}</span></a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="contacto" data-parada className={`${s.seccion} ${s.contacto}`}>
          <h2>Pide la tuya</h2>
          <a className={s.boton} href={whatsapp('Hola, DEBARRIO. Quiero información sobre:')}>Escribir por WhatsApp</a>
          <p>
            <a href={CONTACTO.instagram}>Instagram: deb4rrio</a>
            <a href={`mailto:${CONTACTO.email}`}>{CONTACTO.email}</a>
            <a href={`tel:${CONTACTO.telefono.replaceAll(' ', '')}`}>{CONTACTO.telefono}</a>
          </p>
          <p>{MARCA.oferta}</p>
        </section>
      </main>
      {visor}
    </>
  )
}

createRoot(document.getElementById('raiz')!).render(<StrictMode><Pagina /><Ancla /></StrictMode>)
