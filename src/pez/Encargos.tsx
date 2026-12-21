import terrazo from '../assets/portada/terrazo.webp'
import { Imagen } from '../comun/Imagen.tsx'
import { whatsapp } from '../datos/contacto.ts'
import { ENCARGOS } from '../datos/contenido.ts'
import { obra } from '../datos/obras.ts'
import b from './Boton.module.css'
import s from './Encargos.module.css'

export function Encargos() {
  return (
    <section id="encargos" className={s.seccion} style={{ backgroundImage: `url(${terrazo})` }} aria-labelledby="titulo-encargos">
      <h2 id="titulo-encargos" className={s.vertical}>Encargos</h2>
      <div className={s.lista}>
        {ENCARGOS.map((e) => (
          <article key={e.id} className={s.encargo}>
            <div className={s.fotos} data-fotos={e.obras.length}>
              {e.obras.map((o) => (
                <Imagen key={o} obra={obra(o)} sizes="(max-width: 52rem) 45vw, 24vw" />
              ))}
            </div>
            <div className={s.texto}>
              <h3>{e.nombre}</h3>
              <p>{e.texto}</p>
              <p className={s.precio}>{e.precio}</p>
              <a className={b.principal} href={whatsapp(e.mensaje)}>{e.boton}</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
