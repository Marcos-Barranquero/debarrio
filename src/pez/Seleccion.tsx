import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Imagen } from '../comun/Imagen.tsx'
import { useVisor } from '../comun/useVisor.tsx'
import { obra, TECNICAS } from '../datos/obras.ts'
import b from './Boton.module.css'
import s from './Seleccion.module.css'

/** alto: proporción de la pared; pared y tinta: color del muro cuando la obra está en el centro. */
const COLGADAS = [
  { ...obra('rama'), escala: 0.86, pared: '#26231f', tinta: '#fff' },
  { ...obra('sierra-granate'), escala: 0.8, pared: '#8f1536', tinta: '#fff' },
  { ...obra('pez-de-linea-azul'), escala: 0.92, pared: '#f2b632', tinta: '#201703' },
  { ...obra('pez-esmaltado'), escala: 0.7, pared: '#0b7673', tinta: '#fff' },
  { ...obra('medusa-rosa'), escala: 0.9, pared: '#f27a2c', tinta: '#200d02' },
  { ...obra('pez-de-nacar'), escala: 0.72, pared: '#4b3aa6', tinta: '#fff' },
  { ...obra('bocadillo'), escala: 0.96, pared: '#c91f6a', tinta: '#fff' },
]

export function Seleccion() {
  const [activa, setActiva] = useState(2)
  const [limites, setLimites] = useState({ left: 0, right: 0 })
  const activaRef = useRef(activa)
  const pista = useRef<HTMLUListElement>(null)
  const marco = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const quieto = useReducedMotion()
  const arrastrando = useRef(false)
  const { abrir, visor } = useVisor(COLGADAS)

  const destino = useCallback((i: number) => {
    const li = pista.current?.children[i] as HTMLElement | undefined
    if (!li || !marco.current) return 0
    return marco.current.clientWidth / 2 - (li.offsetLeft + li.offsetWidth / 2)
  }, [])

  const cercana = (posicion: number) => {
    let mejor = 0
    COLGADAS.forEach((_, i) => {
      if (Math.abs(destino(i) - posicion) < Math.abs(destino(mejor) - posicion)) mejor = i
    })
    return mejor
  }

  const ir = (i: number, velocidad = 0) => {
    const n = Math.max(0, Math.min(COLGADAS.length - 1, i))
    activaRef.current = n
    setActiva(n)
    if (quieto) x.set(destino(n))
    else animate(x, destino(n), { type: 'spring', duration: 0.7, bounce: velocidad ? 0.12 : 0, velocity: velocidad })
  }

  useEffect(() => {
    const colocar = () => {
      setLimites({ left: destino(COLGADAS.length - 1), right: destino(0) })
      x.set(destino(activaRef.current))
    }
    colocar()
    window.addEventListener('resize', colocar)
    return () => window.removeEventListener('resize', colocar)
  }, [destino, x])

  const actual = COLGADAS[activa]
  return (
    <section
      id="seleccion"
      aria-labelledby="titulo-seleccion"
      className={s.portada}
      style={{ '--pared': actual.pared, '--texto': actual.tinta, '--boton': actual.tinta, '--boton-texto': actual.pared } as CSSProperties}
    >
      <div ref={marco} className={s.pared}>
        <motion.ul
          ref={pista}
          className={s.pista}
          style={{ x }}
          drag="x"
          dragConstraints={limites}
          dragElastic={0.18}
          dragMomentum={false}
          onDragStart={() => (arrastrando.current = true)}
          onDrag={() => {
            const i = cercana(x.get())
            if (i !== activa) setActiva(i)
          }}
          onDragEnd={(_, info) => {
            ir(cercana(x.get() + info.velocity.x * 0.22), info.velocity.x)
            // El clic llega justo después de soltar: no debe abrir la obra.
            setTimeout(() => (arrastrando.current = false))
          }}
        >
          {COLGADAS.map((o, i) => (
            <li key={o.slug} style={{ '--escala': o.escala, aspectRatio: `${o.ancho} / ${o.alto}` } as CSSProperties}>
              <button
                type="button"
                aria-label={`Ampliar ${o.titulo}`}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && ir(i)}
                onClick={() => !arrastrando.current && (i === activa ? abrir(o) : ir(i))}
              >
                <Imagen obra={o} sizes="(max-width: 52rem) 80vw, 45vw" alt="" />
              </button>
            </li>
          ))}
        </motion.ul>
      </div>
      <div className={s.pie}>
        <div className={s.titular}>
          <h2 id="titulo-seleccion">Una selección de obra original</h2>
          <a className={b.principal} href="./obras.html">Ver todas las obras</a>
        </div>
        <div className={s.cartela}>
          <p aria-live="polite">
            <strong>{actual.titulo}</strong>
            <span>{TECNICAS[actual.tecnica]}</span>
          </p>
          <div>
            <button type="button" onClick={() => ir(activa - 1)} disabled={activa === 0}>Anterior</button>
            <button type="button" onClick={() => ir(activa + 1)} disabled={activa === COLGADAS.length - 1}>Siguiente</button>
          </div>
        </div>
      </div>
      {visor}
    </section>
  )
}
