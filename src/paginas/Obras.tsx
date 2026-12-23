import { useState } from 'react'
import { Banda } from '../componentes/Banda.tsx'
import { Imagen } from '../componentes/Imagen.tsx'
import { Proceso } from '../componentes/Proceso.tsx'
import { useVisor } from '../componentes/useVisor.tsx'
import { whatsapp } from '../datos/contacto.ts'
import { ENCARGOS, PRECIO_OBRA, PROCESOS, TECNICAS_TEXTO } from '../datos/contenido.ts'
import { OBRAS, TECNICAS, type Tecnica } from '../datos/obras.ts'
import s from './Obras.module.css'

// En «Todas» se alternan las técnicas, para que no salgan seguidas las que más obras tienen.
const porTecnica = TECNICAS_TEXTO.map((t) => OBRAS.filter((o) => o.tecnica === t.id))
const TODAS = Array.from({ length: Math.max(...porTecnica.map((g) => g.length)) }, (_, i) =>
  porTecnica.flatMap((g) => g[i] ?? []),
).flat()
const RETRATO = ENCARGOS.find((e) => e.id === 'mascotas')!
const TANDA = 32

const tecnicaDeLaUrl = (): Tecnica | null =>
  TECNICAS_TEXTO.find((t) => t.id === new URLSearchParams(location.search).get('tecnica'))?.id ?? null

export function Obras() {
  const [tecnica, setTecnica] = useState<Tecnica | null>(tecnicaDeLaUrl)
  const visibles = tecnica ? TODAS.filter((o) => o.tecnica === tecnica) : TODAS
  const [cuantas, setCuantas] = useState(TANDA)
  const { abrir, visor } = useVisor(visibles)
  const filtrar = (t: Tecnica | null) => {
    setTecnica(t)
    setCuantas(TANDA)
    history.replaceState(null, '', t ? `?tecnica=${t}` : location.pathname)
  }
  return (
    <>
      <Banda titulo="Mis obras" fondo="obras">
        {TECNICAS_TEXTO.find((t) => t.id === tecnica)?.texto ?? `Obra original. ${PRECIO_OBRA}.`}
      </Banda>
      <section className="bloque">
        <fieldset className={s.filtros} aria-label="Filtrar por técnica">
          <button type="button" aria-pressed={!tecnica} onClick={() => filtrar(null)}>
            Todas
          </button>
          {TECNICAS_TEXTO.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === tecnica} onClick={() => filtrar(t.id)}>
              {t.nombre}
            </button>
          ))}
        </fieldset>
        <ul className={s.obras}>
          {visibles.slice(0, cuantas).map((o, i) => (
            <li key={o.slug}>
              <button type="button" onClick={() => abrir(o)}>
                <Imagen obra={o} sizes="(max-width: 48rem) 46vw, 23rem" prioridad={i < 3} alt="" />
                <span>
                  <strong>{o.titulo}</strong>
                  {TECNICAS[o.tecnica]}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {cuantas < visibles.length && (
          <p className={s.mas}>
            <button type="button" className="boton" onClick={() => setCuantas(cuantas + TANDA)}>
              Ver más obras
            </button>
          </p>
        )}
      </section>
      {tecnica === 'mascotas' && (
        <section className="bloque gris">
          <Proceso {...PROCESOS.mascotas} />
          <p className={s.mas}>
            <a className="boton" href={whatsapp(RETRATO.mensaje)}>
              {RETRATO.boton} · {RETRATO.precio}
            </a>
          </p>
        </section>
      )}
      {visor}
    </>
  )
}
