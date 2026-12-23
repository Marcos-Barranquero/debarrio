import { useEffect, useState } from 'react'
import { MARCA } from '../datos/contenido.ts'
import { obra } from '../datos/obras.ts'
import { Imagen } from './Imagen.tsx'
import { CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon } from './iconos.ts'
import s from './Pase.module.css'

const VISTAS = [
  { obra: 'sierra-roja', titulo: MARCA.nombre, texto: MARCA.lema, boton: 'Ver mis obras', href: './obras.html' },
  {
    obra: 'bocadillo',
    titulo: 'Creaciones por encargo',
    texto: 'Retratos de mascotas, grabados para bodas, bajorrelieves y fotograbados.',
    boton: 'Ver los encargos',
    href: './index.html#encargos',
  },
  {
    obra: 'formas-en-fuga',
    titulo: 'Pablo de Barrio',
    texto: 'Artista plástico. Pintura, grabado, escultura y upcycling en Madrid.',
    boton: 'Quién soy',
    href: './quien-soy.html',
  },
]
const PAUSA = 6500

/** Pase de imágenes a todo el ancho. Se detiene al señalarlo, al enfocarlo o con su botón. */
export function Pase() {
  const [actual, setActual] = useState(0)
  const [enMarcha, setEnMarcha] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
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
          <div key={v.obra} className={s.vista} data-activa={i === actual} inert={i !== actual}>
            <Imagen obra={obra(v.obra)} sizes="100vw" prioridad={i === 0} alt="" />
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
            key={v.obra}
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
          onClick={() => setEnMarcha(!enMarcha)}
        >
          {enMarcha ? <PauseIcon size={16} weight="fill" /> : <PlayIcon size={16} weight="fill" />}
        </button>
      </div>
    </section>
  )
}
