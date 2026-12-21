import { Imagen } from '../comun/Imagen.tsx'
import { MARCA, TECNICAS_TEXTO } from '../datos/contenido.ts'
import { obra } from '../datos/obras.ts'
import s from './Tecnicas.module.css'

export function Tecnicas() {
  return (
    <section className={s.seccion} aria-labelledby="titulo-tecnicas">
      <div className={s.intro}>
        <h2 id="titulo-tecnicas">{MARCA.lema}</h2>
        <p>
          {MARCA.proyecto}. Experimenta con medios, soportes y elementos distintos para escapar de lo digital y
          reconectar con lo analógico.
        </p>
      </div>
      <ul className={s.tiras}>
        {TECNICAS_TEXTO.map((t) => (
          <li key={t.id}>
            <a href={`./obras.html?tecnica=${t.id}`}>
              <Imagen obra={obra(t.portada)} sizes="(max-width: 52rem) 100vw, 40vw" alt="" />
              <span className={s.rotulo}>
                <strong>{t.nombre}</strong>
                <span>{t.texto}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
