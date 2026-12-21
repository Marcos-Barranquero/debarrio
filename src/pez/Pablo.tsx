import pablo from '../assets/portada/pablo.webp'
import { BIOGRAFIA } from '../datos/contenido.ts'
import s from './Pablo.module.css'

export function Pablo() {
  const [entrada, ...resto] = BIOGRAFIA
  return (
    <section id="pablo" className={s.seccion} aria-labelledby="titulo-pablo">
      <img
        className={s.foto}
        src={pablo}
        width={1254}
        height={1254}
        loading="lazy"
        alt="Pablo de espaldas, con el pelo rosa, frente a un muro pintado con la firma DEBARRIO"
      />
      <div className={s.texto}>
        <h2 id="titulo-pablo">Conoce DEBARRIO</h2>
        <p className={s.entrada}>{entrada}</p>
        {resto.map((p) => <p key={p}>{p}</p>)}
      </div>
    </section>
  )
}
