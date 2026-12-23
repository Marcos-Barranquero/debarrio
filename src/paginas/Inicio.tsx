import pablo from '../assets/pablo.webp'
import { Medusa, useMedusaSuelta } from '../componentes/Medusa.tsx'
import { Pase } from '../componentes/Pase.tsx'
import { Recorte } from '../componentes/Recorte.tsx'
import { useVisor } from '../componentes/useVisor.tsx'
import { whatsapp } from '../datos/contacto.ts'
import { BIOGRAFIA, DESTACADAS, ENCARGOS, MARCA, PRECIO_OBRA, rutaTecnica, TECNICAS_TEXTO } from '../datos/contenido.ts'
import { obra, TECNICAS } from '../datos/obras.ts'
import { rutaFicha } from '../datos/sitio.ts'
import s from './Inicio.module.css'

const destacadas = DESTACADAS.map(obra)

export function Inicio() {
  const { alPulsar, visor } = useVisor(destacadas)
  const suelta = useMedusaSuelta()
  return (
    <>
      <Pase />

      <section className="bloque">
        <div className="titular">
          <h2>Obras destacadas</h2>
          <p>Piezas únicas, hechas a mano en Madrid. {PRECIO_OBRA}, con envíos a toda España.</p>
        </div>
        <ul className={s.tarjetas}>
          {destacadas.map((o) => (
            <li key={o.slug} className={s.tarjeta}>
              <Recorte foto={o.slug} forma="tarjeta" sizes="(max-width: 48rem) 92vw, 23rem" />
              <div>
                <h3>{o.titulo}</h3>
                <p>{TECNICAS[o.tecnica]}</p>
                <a href={rutaFicha(o.slug)} onClick={alPulsar(o)} aria-label={`Ver la obra ${o.titulo}`}>
                  Ver la obra
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bloque gris">
        <div className="titular">
          <h2>Qué hago</h2>
          <p>{MARCA.proyecto}. Medios, soportes y elementos distintos para reconectar con lo analógico.</p>
        </div>
        <ul className={s.tecnicas}>
          {TECNICAS_TEXTO.map((t) => (
            <li key={t.id}>
              <a href={rutaTecnica(t)}>
                <Recorte foto={t.portada} forma="circulo" sizes="(max-width: 48rem) 45vw, 16rem" />
                <h3>{t.nombre}</h3>
              </a>
              <p>{t.texto}</p>
            </li>
          ))}
        </ul>
        <p className={s.centro}>
          <a className="boton" href="/obras">
            Ver todas mis obras
          </a>
        </p>
      </section>

      <section className={s.partida}>
        <img
          src={pablo}
          width={1254}
          height={1254}
          loading="lazy"
          alt="Pablo de espaldas, con el pelo rosa, frente a un muro pintado con la firma DEBARRIO"
        />
        <div>
          <h2>Quién soy</h2>
          {BIOGRAFIA.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <a className="boton" href="/contacto">
            Escribirme
          </a>
        </div>
      </section>

      <section id="encargos" className="bloque">
        <div className="titular">
          <h2>Encargos</h2>
          <p>Cuéntame tu idea y la hacemos juntos.</p>
        </div>
        <ul className={`${s.tarjetas} ${s.encargos}`}>
          {ENCARGOS.map((e) => (
            <li key={e.id} className={s.tarjeta}>
              <Recorte foto={e.foto} forma="tarjeta" sizes="(max-width: 48rem) 92vw, 17rem" />
              <div>
                <h3>{e.nombre}</h3>
                <p>{e.texto}</p>
                <p className={s.precio}>{e.precio}</p>
                <a href={whatsapp(e.mensaje)}>{e.boton}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.franja}>
        {!suelta && <Medusa suelta={false} />}
        <h2>¿Buscas una pieza o tienes una idea?</h2>
        <a className="boton" href="/contacto">
          Contactar
        </a>
      </section>
      {suelta && <Medusa suelta />}
      {visor}
    </>
  )
}
