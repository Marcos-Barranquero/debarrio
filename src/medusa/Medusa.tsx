import { useEffect, useRef } from 'react'
import type { Pose } from './escena.ts'
import s from './medusa.module.css'

/** Profundidad: el agua se oscurece de sección en sección. */
const AGUA = ['#8fd8d2', '#126a84', '#125389', '#1c3c86', '#34297a', '#4d1b62'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
const suave = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t) }

/** Por sección: x, y, escala. En móvil la medusa asoma por los lados y deja leer. */
const ANCHO: [number, number, number][] = [[0.3, 0.42, 1.3], [-0.52, 0.3, 1.3], [0.55, 0.3, 1.3], [-0.58, 0.32, 1.2], [0.56, 0.3, 1.25], [0.42, 0.36, 1.35]]
const MOVIL: [number, number, number][] = [[0.22, 0.46, 0.78], [-0.95, 0.42, 0.95], [0.95, 0.42, 0.95], [-0.95, 0.42, 0.9], [0.95, 0.42, 0.95], [0.3, 0.42, 0.9]]

export function Medusa() {
  const lienzo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const secciones = [...document.querySelectorAll<HTMLElement>('[data-parada]')]
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pose: Pose = { x: 0, y: 0, escala: 1, giro: 0, inclina: 0, opaca: 1 }

    const leer = () => {
      const alto = innerHeight, movil = innerWidth < 832
      const paradas = movil ? MOVIL : ANCHO
      // Avanza una parada cada vez que el límite entre secciones cruza la pantalla.
      let p = 0, agua = 0
      secciones.slice(1).forEach((el) => {
        const borde = el.getBoundingClientRect().top / alto
        p += suave((0.82 - borde) / 0.6)
        agua += suave((1.05 - borde) / 0.6)
      })
      const mezcla = (v: number, f: (i: number) => number) => { const i = Math.min(paradas.length - 2, Math.floor(v)); return f(i) + (f(i + 1) - f(i)) * (v - i) }
      pose.x = mezcla(p, (i) => paradas[i][0]); pose.y = mezcla(p, (i) => paradas[i][1]); pose.escala = mezcla(p, (i) => paradas[i][2])
      pose.giro = quieto ? 0 : (scrollY / alto) * 1.5
      pose.inclina = pose.x * -0.16
      pose.opaca = movil ? 1 - 0.5 * Math.min(1, p) : 1
      const raiz = document.documentElement
      raiz.style.setProperty('--agua', `rgb(${[0, 1, 2].map((c) => Math.round(mezcla(agua, (i) => AGUA[i][c]))).join(' ')})`)
      raiz.dataset.hondo = String(agua > 0.45)
    }
    leer()
    addEventListener('scroll', leer, { passive: true }); addEventListener('resize', leer)

    let limpiar = () => {}
    let vivo = true
    import('./escena.ts')
      .then(({ crearEscena }) => { if (vivo && lienzo.current) limpiar = crearEscena(lienzo.current, () => pose, quieto) })
      // Sin WebGL la página se lee igual, solo que sin medusa.
      .catch((e: unknown) => console.warn('No se ha podido mostrar la medusa en 3D', e))
    return () => { vivo = false; limpiar(); removeEventListener('scroll', leer); removeEventListener('resize', leer) }
  }, [])

  return <canvas ref={lienzo} className={s.lienzo} aria-hidden="true" />
}
