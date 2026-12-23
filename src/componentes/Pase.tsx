import { useEffect, useState } from 'react'
import { VISTAS } from '../datos/contenido.ts'
import { CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon } from './iconos.ts'
import s from './Pase.module.css'
import { Recorte } from './Recorte.tsx'
import { useMedia } from './useMedia.ts'

const PAUSA = 6500

/** Pase de imágenes a todo el ancho. Se detiene al señalarlo, al enfocarlo o con su botón. */
export function Pase() {
  const [actual, setActual] = useState(0)
  const calma = useMedia('(prefers-reduced-motion: reduce)')
  const [elegido, setElegido] = useState<boolean | null>(null)
  const enMarcha = elegido ?? !calma
  const [encima, setEncima] = useState(false)
  const ir = (n: number) => setActual((n + VISTAS.length) % VISTAS.length)

  useEffect(() => {
    if (!enMarcha || encima) return
    const reloj = setTimeout(() => setActual((actual + 1) % VISTAS.length), PAUSA)
    return () => clearTimeout(reloj)
  }, [actual, enMarcha, encima])

  return (
    <section
      className={s.pase}
      aria-roledescription="carrusel"
      aria-label="Presentación"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setEncima(true)}
      onPointerLeave={() => setEncima(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setEncima(true)}
      onBlur={() => setEncima(false)}
    >
      {VISTAS.map((v, i) => {
        const Titulo = i === 0 ? 'h1' : 'h2'
        return (
          <div key={v.foto} className={s.vista} data-activa={i === actual} inert={i !== actual}>
            <Recorte foto={v.foto} forma="fondo" sizes="100vw" prioridad={i === 0} centro={v.centro} />
            <div className={s.texto}>
              <Titulo>{v.titulo}</Titulo>
              <p>{v.texto}</p>
              <a className="boton" href={v.href}>
                {v.boton}
              </a>
            </div>
          </div>
        )
      })}
      <button type="button" className={s.flecha} aria-label="Anterior" onClick={() => ir(actual - 1)}>
        <CaretLeftIcon size={28} />
      </button>
      <button type="button" className={s.flecha} aria-label="Siguiente" onClick={() => ir(actual + 1)}>
        <CaretRightIcon size={28} />
      </button>
      <div className={s.puntos}>
        {VISTAS.map((v, i) => (
          <button
            key={v.foto}
            type="button"
            aria-label={`Ver ${v.titulo}`}
            aria-current={i === actual}
            onClick={() => ir(i)}
          />
        ))}
        <button
          type="button"
          className={s.pausa}
          aria-label={enMarcha ? 'Detener el pase' : 'Reanudar el pase'}
          onClick={() => setElegido(!enMarcha)}
        >
          {enMarcha ? <PauseIcon size={16} weight="fill" /> : <PlayIcon size={16} weight="fill" />}
        </button>
      </div>
    </section>
  )
}
