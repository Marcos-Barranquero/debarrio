import '@fontsource/bowlby-one/latin.css'
import '@fontsource-variable/familjen-grotesk/wght.css'
import './edificio.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Ancla } from '../comun/Ancla.tsx'
import pablo from '../assets/portada/pablo.webp'
import { Firma } from '../comun/Firma.tsx'
import { Imagen } from '../comun/Imagen.tsx'
import { CONTACTO, whatsapp } from '../datos/contacto.ts'
import { BIOGRAFIA, ENCARGOS, MARCA } from '../datos/contenido.ts'
import { obra } from '../datos/obras.ts'
import { Ascensor } from './Ascensor.tsx'
import { Planta } from './Planta.tsx'
import { PLANTAS } from './plantas.ts'
import s from './edificio.module.css'

const TENDIDAS = ['pez-luna-malva', 'estrella', 'retrato-rojo', 'pez-de-linea-azul', 'palma'].map(obra)
const TIMBRES = [
  { nombre: 'WhatsApp', dato: CONTACTO.telefono, href: whatsapp('Hola, DEBARRIO. Quiero información sobre:') },
  { nombre: 'Instagram', dato: 'deb4rrio', href: CONTACTO.instagram },
  { nombre: 'Correo', dato: CONTACTO.email, href: `mailto:${CONTACTO.email}` },
  { nombre: 'Teléfono', dato: CONTACTO.telefono, href: `tel:${CONTACTO.telefono.replaceAll(' ', '')}` },
]

function Edificio() {
  return (
    <>
      <main>
        <section id="azotea" className={s.azotea}>
          <div className={s.cielo}>
            <p>{MARCA.lema}</p>
            <div>
              <a className={s.boton} href="#acuarela">Bajar a ver las obras</a>
              <a className={s.enlace} href="#encargos">Hacer un encargo</a>
            </div>
          </div>
          <div className={s.rotulo}>
            <h1 aria-label={MARCA.nombre}>
              {[...MARCA.nombre].map((l, i) => <span key={i} aria-hidden="true">{l}</span>)}
            </h1>
          </div>
          <div className={s.tendedero} aria-hidden="true">
            {TENDIDAS.map((o, i) => (
              <div key={o.slug} className={s.tendida} style={{ '--i': i, flexGrow: o.ancho / o.alto }}>
                <Imagen obra={o} sizes="(max-width: 52rem) 40vw, 16rem" prioridad alt="" />
              </div>
            ))}
          </div>
        </section>

        <div className={s.edificio}>
          <section id="pablo" className={s.atico} aria-labelledby="t-pablo">
            <figure>
              <img src={pablo} width={1254} height={1254} alt="Pablo de espaldas, con el pelo rosa, frente a un muro pintado con la firma DEBARRIO" />
            </figure>
            <div>
              <h2 id="t-pablo">En el ático vive Pablo</h2>
              {BIOGRAFIA.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>

          {PLANTAS.map((p) => <Planta key={p.id} planta={p} />)}

          <section id="encargos" className={s.bajos} aria-labelledby="t-encargos">
            <h2 id="t-encargos">Encargos a pie de calle</h2>
            <div className={s.tiendas}>
              {ENCARGOS.map((e) => (
                <article key={e.id} className={s.tienda} data-tienda={e.id}>
                  <h3>{e.nombre}</h3>
                  <div className={s.escaparate}>
                    {e.obras.map((o) => <Imagen key={o} obra={obra(o)} sizes="(max-width: 52rem) 45vw, 18rem" />)}
                    <p className={s.precio}>{e.precio}</p>
                  </div>
                  <div className={s.mostrador}>
                    <p>{e.texto}</p>
                    <a href={whatsapp(e.mensaje)}>{e.boton}</a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="contacto" className={s.portal} aria-labelledby="t-contacto">
            <div className={s.puerta} aria-hidden="true"><Firma /></div>
            <div className={s.telefonillo}>
              <h2 id="t-contacto">Llama al timbre</h2>
              <div className={s.rejilla} aria-hidden="true" />
              <ul>
                {TIMBRES.map((t) => (
                  <li key={t.nombre}><a href={t.href}><i aria-hidden="true" /><span><strong>{t.nombre}</strong>{t.dato}</span></a></li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>
      <footer className={s.acera}>
        <p>{MARCA.nombre}. {MARCA.disciplinas}.</p>
        <p>{MARCA.oferta}</p>
      </footer>
      <Ascensor />
    </>
  )
}

createRoot(document.getElementById('raiz')!).render(<StrictMode><Edificio /><Ancla /></StrictMode>)
