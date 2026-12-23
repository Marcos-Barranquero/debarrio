/*
 * Mueve la medusa rosa de Pablo: dibuja la acuarela recortada en tiras horizontales
 * y desplaza cada una. Así late y ondula sin necesidad de 3D.
 */
export const LIENZO = { ancho: 170, alto: 200 }
const ANCHO = 112
/** A esta altura acaba la campana y empiezan los tentáculos. */
const BORDE = 0.4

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

export function dibujar(ctx: CanvasRenderingContext2D, foto: HTMLImageElement, { tiempo, giro, arrastre }: Postura) {
  const { ancho, alto } = LIENZO
  const altoFoto = (ANCHO * foto.naturalHeight) / foto.naturalWidth
  const paso = 1.5
  ctx.clearRect(0, 0, ancho, alto)
  ctx.save()
  ctx.translate(ancho / 2, 60)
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
  ctx.restore()
}
