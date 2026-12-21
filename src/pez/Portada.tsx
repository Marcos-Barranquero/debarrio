import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import { MARCA } from '../datos/contenido.ts'
import medidas from '../datos/piezas.json'
import b from './Boton.module.css'
import { Cabecera } from './Cabecera.tsx'
import s from './Portada.module.css'

const archivos = import.meta.glob<string>('../assets/piezas/*.webp', { eager: true, import: 'default', query: '?url' })
const archivo = (nombre: string) => archivos[`../assets/piezas/${nombre}.webp`]

type Pez = keyof typeof medidas
/** x, y y ancho en proporción al lienzo; alto en proporción al ancho de la pieza. */
type Medida = [x: number, y: number, ancho: number, alto: number]

const PECES: { slug: Pez; titulo: string; fondo: string }[] = [
  { slug: 'pez-caracola', titulo: 'Pez caracola', fondo: '#f3cfd6' },
  { slug: 'pez-de-rio', titulo: 'Pez de río', fondo: '#c9dfd2' },
  { slug: 'pez-de-barro', titulo: 'Pez de barro', fondo: '#f2d3b4' },
  { slug: 'pez-de-nacar', titulo: 'Pez de nácar', fondo: '#cfd5ec' },
  { slug: 'pez-de-la-concha', titulo: 'Pez de la concha', fondo: '#dfe3b6' },
]

const NOMBRES: Record<string, string> = {
  cabeza: 'la piedra de la cabeza',
  cola: 'la piedra de la cola',
  aleta: 'la piedra de la aleta',
  concha: 'la concha',
  cuarzo: 'el cuarzo',
}

/** Piedras de otros peces que esperan sueltas junto al dibujo. */
const SUELTAS: { de: Pez; pieza: string; x: number; y: number; giro: number }[] = [
  { de: 'pez-de-la-concha', pieza: 'concha', x: 0.17, y: 0.93, giro: -14 },
  { de: 'pez-de-nacar', pieza: 'aleta', x: 0.42, y: 0.97, giro: 32 },
  { de: 'pez-de-rio', pieza: 'cuarzo', x: 0.63, y: 0.96, giro: -40 },
]

const medidaDe = (pez: Pez, pieza: string) =>
  (medidas[pez].piezas as unknown as Record<string, Medida>)[pieza]

let capa = 10

interface PiedraProps {
  pez: Pez
  pieza: string
  x: number
  y: number
  giro?: number
  escala?: number
  espera: number
  limites: RefObject<HTMLElement | null>
}

function Piedra({ pez, pieza, x, y, giro = 0, escala = 1, espera, limites }: PiedraProps) {
  const [, , ancho, alto] = medidaDe(pez, pieza)
  const quieto = useReducedMotion()
  const dx = useMotionValue(0)
  const dy = useMotionValue(0)
  const [z, setZ] = useState(3)
  const alFrente = () => setZ(++capa)

  const mover = (e: KeyboardEvent) => {
    const paso = e.shiftKey ? 60 : 16
    const eje = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key]
    if (!eje) return
    e.preventDefault()
    alFrente()
    dx.set(dx.get() + eje[0])
    dy.set(dy.get() + eje[1])
  }

  return (
    <motion.button
      type="button"
      className={s.piedra}
      aria-label={`Mover ${NOMBRES[pieza]}. Usa las flechas del teclado.`}
      style={{
        x: dx,
        y: dy,
        rotate: giro,
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: `${ancho * escala * 100}%`,
        aspectRatio: `1 / ${alto}`,
        zIndex: z,
      }}
      drag
      dragConstraints={limites}
      dragElastic={0.15}
      dragTransition={{ power: 0.12, timeConstant: 140, bounceStiffness: 400, bounceDamping: 34 }}
      whileDrag={{ scale: 1.05 }}
      onPointerDown={alFrente}
      onKeyDown={mover}
      initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 1.25 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        scale: { type: 'spring', duration: 0.5, bounce: 0.18, delay: espera },
        opacity: { duration: 0.12, delay: espera },
      }}
    >
      <img src={archivo(`${pez}_${pieza}`)} alt="" draggable={false} />
    </motion.button>
  )
}

export function Portada() {
  const [indice, setIndice] = useState(0)
  const [ronda, setRonda] = useState(0)
  const seccion = useRef<HTMLElement>(null)
  const trazo = useRef<HTMLImageElement>(null)
  const quieto = useReducedMotion()
  const pez = PECES[indice]
  const { alto, piezas } = medidas[pez.slug]

  useEffect(() => {
    if (!trazo.current || quieto) return
    const pintura = animate(
      trazo.current,
      { clipPath: ['inset(-5% 100% -5% 0%)', 'inset(-5% 0% -5% 0%)'] },
      { duration: 1.1, ease: [0.77, 0, 0.175, 1] },
    )
    return () => pintura.stop()
  }, [indice, quieto])

  const otroPez = () => {
    setIndice((i) => (i + 1) % PECES.length)
    setRonda((r) => r + 1)
  }

  return (
    <section id="inicio" ref={seccion} className={s.portada} style={{ '--fondo': pez.fondo } as CSSProperties}>
      <Cabecera />
      <h1 className={s.nombre}>{MARCA.nombre}</h1>
      <div className={s.texto}>
        <p className={s.disciplinas}>{MARCA.disciplinas}</p>
        <p>{MARCA.oferta}</p>
        <div className={b.grupo}>
          <a className={b.principal} href="./obras.html">Ver la obra original</a>
          <a className={b.enlace} href="#encargos">Hacer un encargo</a>
        </div>
      </div>

      <div className={s.lienzo} style={{ aspectRatio: `1 / ${alto}` }}>
        <img
          key={pez.slug}
          ref={trazo}
          className={s.trazo}
          src={archivo(`${pez.slug}_trazo`)}
          alt={`${pez.titulo}: cuerpo de pez pintado con acuarela`}
          fetchPriority="high"
          draggable={false}
        />
        {Object.entries(piezas as unknown as Record<string, Medida>).map(([pieza, [x, y]], i) => (
          <Piedra
            key={`${ronda}-${pez.slug}-${pieza}`}
            pez={pez.slug}
            pieza={pieza}
            x={x}
            y={y}
            espera={quieto ? 0 : 0.75 + i * 0.14}
            limites={seccion}
          />
        ))}
        {SUELTAS.filter((p) => p.de !== pez.slug).map((p, i) => (
          <Piedra
            key={`${ronda}-suelta-${p.de}-${p.pieza}`}
            pez={p.de}
            pieza={p.pieza}
            x={p.x}
            y={p.y}
            giro={p.giro}
            escala={0.72}
            espera={quieto ? 0 : 1.15 + i * 0.08}
            limites={seccion}
          />
        ))}
      </div>

      <div className={s.juego}>
        <p>{pez.titulo}, acuarela y piedra. Arrastra las piezas y monta el tuyo.</p>
        <button type="button" onClick={otroPez}>Ver otro pez</button>
      </div>
    </section>
  )
}
