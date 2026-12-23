import type { PROCESOS } from '../datos/contenido.ts'
import s from './Proceso.module.css'
import { Recorte } from './Recorte.tsx'

/** Obras a medias: los pasos de una pieza, en orden. */
export function Proceso({ titulo, texto, forma, pasos }: (typeof PROCESOS)[keyof typeof PROCESOS]) {
  return (
    <>
      <div className="titular">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
      <ol className={s.pasos} data-forma={forma}>
        {pasos.map((p) => (
          <li key={p.foto}>
            <Recorte foto={p.foto} forma={forma} sizes="(max-width: 48rem) 92vw, 23rem" alt={p.alt} />
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </>
  )
}
