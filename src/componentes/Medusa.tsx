import { useEffect, useRef, useState } from 'react'
import { disfrazDe } from './disfraces.ts'
import s from './Medusa.module.css'
import { AIRE, dibujar, LIENZO, type Puesto } from './medusa.ts'
import { useMedia } from './useMedia.ts'

/** Con margen de sobra acompaña al bajar la página; si no, espera quieta al final. */
export function useMedusaSuelta() {
  const cabe = useMedia('(min-width: 85rem) and (hover: hover)')
  const calma = useMedia('(prefers-reduced-motion: reduce)')
  return cabe && !calma
}

const limitar = (n: number, tope: number) => Math.max(-tope, Math.min(tope, n))
/** Ancho del contenido (71rem) y pausa hasta que vuelve tras asustarse. */
const CONTENIDO = 1136
const SUSTO = 3200

/** Adorno: una medusa que nada. Al tocarla suelta tinta y se escapa. */
export function Medusa({ suelta }: { suelta: boolean }) {
  const caja = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const [tinta, setTinta] = useState<{ x: number; y: number; id: number } | null>(null)

  useEffect(() => {
    const div = caja.current
    const canvas = lienzo.current
    const ctx = canvas?.getContext('2d')
    if (!div || !canvas || !ctx) return
    const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
    const densidad = Math.min(2, devicePixelRatio)
    canvas.width = LIENZO.ancho * densidad
    canvas.height = (LIENZO.alto + AIRE) * densidad
    ctx.scale(densidad, densidad)

    const foto = new Image()
    const disfraz = disfrazDe(new Date(), location.search)
    let puesto: Puesto | undefined
    const raton = { x: -1, y: -1 }
    let x = suelta ? -LIENZO.ancho : 0
    let y = suelta ? innerHeight * 0.3 : 0
    let giro = 0
    let huye = 0
    let antes = 0
    let scrollAntes = scrollY
    let cuadro = 0

    const pintar = (ahora: number) => {
      cuadro = requestAnimationFrame(pintar)
      const dt = Math.min(0.05, (ahora - antes) / 1000)
      antes = ahora
      const asustada = ahora < huye
      let destinoX = 0
      let destinoY = Math.sin(ahora / 1400) * 5
      if (suelta) {
        const margen = (document.documentElement.clientWidth - CONTENIDO) / 2
        const fuera = asustada || scrollY < innerHeight * 0.55
        const avance = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
        destinoX = fuera ? -LIENZO.ancho : (margen - LIENZO.ancho) / 2
        destinoY += innerHeight * (0.16 + 0.42 * avance) - (asustada ? 160 : 0)
        // La página la arrastra un poco y ella vuelve a su sitio nadando.
        y -= limitar((scrollY - scrollAntes) * 0.35, 40)
        scrollAntes = scrollY
      } else if (asustada) destinoY = -34
      const paso = 1 - Math.exp(-dt * (asustada ? 5 : 2.2))
      const vx = (destinoX - x) * paso
      const vy = (destinoY - y) * paso
      x += vx
      y += vy
      div.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (x <= -LIENZO.ancho + 1) return

      let mira = limitar(vx * 0.4, 0.8)
      if (raton.x >= 0 && !asustada) {
        const r = canvas.getBoundingClientRect()
        const lejos = raton.x - (r.x + r.width / 2)
        mira += limitar(lejos / 500, 0.7) * limitar((raton.y - r.y) / 300, 1) * -1
      }
      giro += (mira - giro) * (1 - Math.exp(-dt * 3))
      const tiempo = (ahora / 1000) * (asustada ? 1.8 : 1)
      dibujar(ctx, foto, { tiempo, giro, arrastre: limitar(-vx * 6, 26) }, puesto)
    }

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      raton.x = e.clientX
      raton.y = e.clientY
    }
    const asustar = () => {
      if (performance.now() < huye) return
      huye = performance.now() + (suelta ? SUSTO : 700)
      setTinta({ x, y, id: huye })
    }
    // Solo gasta batería mientras se ve.
    const vigia = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(cuadro)
      if (e.isIntersecting || suelta) {
        antes = performance.now()
        cuadro = requestAnimationFrame(pintar)
      }
    })
    const quieta = () => dibujar(ctx, foto, { tiempo: 0, giro: 0, arrastre: 0 }, puesto)
    foto.onload = () => {
      if (disfraz) {
        const dibujo = new Image()
        dibujo.onload = () => {
          puesto = { ...disfraz, dibujo }
          if (calma) quieta()
        }
        dibujo.src = `${import.meta.env.BASE_URL}disfraces/${disfraz.id}.webp`
      }
      if (calma) return quieta()
      addEventListener('pointermove', mover, { passive: true })
      canvas.addEventListener('click', asustar)
      vigia.observe(div)
    }
    foto.src = `${import.meta.env.BASE_URL}medusa.webp`
    return () => {
      foto.onload = null
      cancelAnimationFrame(cuadro)
      vigia.disconnect()
      removeEventListener('pointermove', mover)
      canvas.removeEventListener('click', asustar)
    }
  }, [suelta])

  return (
    <div className={suelta ? s.suelta : s.quieta} aria-hidden="true">
      {/* Borde irregular y grano, como una mancha de acuarela. */}
      <svg width="0" height="0" className={s.filtro} aria-hidden="true">
        <filter id="acuarela" x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="7" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="46" result="mancha" />
          <feColorMatrix
            in="ruido"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -0.45"
            result="grano"
          />
          <feComposite in="mancha" in2="grano" operator="in" />
        </filter>
      </svg>
      {tinta && (
        <i key={tinta.id} className={s.tinta} style={{ transform: `translate(${tinta.x}px, ${tinta.y}px)` }}>
          {['a', 'b', 'c', 'd', 'e'].map((n) => (
            <b key={n} />
          ))}
        </i>
      )}
      <div ref={caja} style={suelta ? { transform: `translateX(-${LIENZO.ancho}px)` } : undefined}>
        <canvas ref={lienzo} style={{ width: LIENZO.ancho, height: LIENZO.alto + AIRE, marginTop: -AIRE }} />
      </div>
    </div>
  )
}
