import type { Disfraz } from './disfraces.ts'

/*
 * Mueve la medusa rosa de Pablo: dibuja la acuarela recortada en tiras horizontales
 * y desplaza cada una. Así late y ondula sin necesidad de 3D.
 */
export const LIENZO = { ancho: 170, alto: 200 }
/** Sitio de más por encima, para que quepa un gorro. */
export const AIRE = 60
const ANCHO = 112
/** A esta altura acaba la campana y empiezan los tentáculos. */
const BORDE = 0.4

export interface Puesto extends Disfraz {
  dibujo: HTMLImageElement
}

export interface Postura {
  /** Segundos. */
  tiempo: number
  /** Hacia dónde se inclina, de -1 a 1. */
  giro: number
  /** Cuánto arrastra los tentáculos al moverse, en píxeles. */
  arrastre: number
}

/** Contracción de la campana, de 0 a 1: rápida al cerrar y lenta al abrir. */
export function pulso(tiempo: number) {
  const c = (((tiempo * 0.42) % 1) + 1) % 1
  return c < 0.25 ? Math.sin((c / 0.25) * (Math.PI / 2)) : Math.cos(((c - 0.25) / 0.75) * (Math.PI / 2)) ** 2
}

/** El gorro sigue a la campana. La punta se queda atrás: se dibuja en tiras, como los tentáculos. */
function vestir(ctx: CanvasRenderingContext2D, { dibujo, ancho, x, y, giro, vuelo }: Puesto, postura: Postura) {
  const altoDibujo = (ancho * dibujo.naturalHeight) / dibujo.naturalWidth
  const balanceo = Math.sin(postura.tiempo * 2.1 + 1) * 0.6 + pulso(postura.tiempo - 0.25) * 0.8 - postura.giro
  const paso = vuelo ? 1 : altoDibujo
  ctx.save()
  ctx.translate(x, y + pulso(postura.tiempo - 0.1) * 1.5)
  ctx.rotate(giro)
  for (let h = 0; h < altoDibujo; h += paso) {
    const v = h / altoDibujo
    ctx.drawImage(
      dibujo,
      0,
      v * dibujo.naturalHeight,
      dibujo.naturalWidth,
      (paso / altoDibujo) * dibujo.naturalHeight,
      -ancho / 2 + balanceo * vuelo * (1 - v) ** 2,
      h - altoDibujo,
      ancho,
      paso + (vuelo ? 0.6 : 0),
    )
  }
  ctx.restore()
}

export function dibujar(ctx: CanvasRenderingContext2D, foto: HTMLImageElement, postura: Postura, puesto?: Puesto) {
  const { tiempo, giro, arrastre } = postura
  const { ancho, alto } = LIENZO
  const altoFoto = (ANCHO * foto.naturalHeight) / foto.naturalWidth
  const paso = 1.5
  ctx.clearRect(0, 0, ancho, alto + AIRE)
  ctx.save()
  ctx.translate(ancho / 2, AIRE + 60)
  ctx.rotate(giro * 0.3)
  ctx.translate(0, -44 - pulso(tiempo) * 5)
  for (let y = 0; y < altoFoto; y += paso) {
    const v = y / altoFoto
    const cola = Math.max(0, v - BORDE) / (1 - BORDE)
    const cierre = pulso(tiempo - v * 0.5) * (v < BORDE ? (v / BORDE) ** 1.3 : 1 - cola * 0.4)
    const w = ANCHO * (1 - 0.15 * cierre)
    const onda = Math.sin(tiempo * 2.1 - v * 6) * 9 * cola + arrastre * cola ** 1.5
    ctx.drawImage(
      foto,
      0,
      v * foto.naturalHeight,
      foto.naturalWidth,
      (paso / altoFoto) * foto.naturalHeight,
      -w / 2 + onda,
      y,
      w,
      paso + 0.6,
    )
  }
  if (puesto) vestir(ctx, puesto, postura)
  ctx.restore()
}
