import { DESTACADAS, ENCARGOS, FONDOS, PROCESOS, TALLER, TECNICAS_TEXTO, VISTAS } from './contenido.ts'

/*
 * Fotos sin marca de agua: miniaturas, fondos y fotos del taller.
 * Son recortes pequeños de la obra; entera y en grande solo se ve en la galería, con marca.
 * Las crea "pnpm obras" a partir de esta lista.
 */
export const FORMAS = {
  circulo: { proporcion: 1, anchos: [320, 640] },
  tarjeta: { proporcion: 4 / 3, anchos: [480, 880] },
  vertical: { proporcion: 4 / 5, anchos: [480, 880] },
  fondo: { proporcion: 16 / 9, anchos: [960, 1600] },
} as const

export type Forma = keyof typeof FORMAS

/** Qué parte se ve: horizontal y vertical, de 0 a 1, y cuánto se acerca (1 = nada). */
export const ENCUADRES: Record<string, [x: number, y: number, zoom?: number]> = {
  'medusa-rosa-tarjeta': [0.5, 0.08],
  'pez-caracola-circulo': [1, 0.5],
  'pareja-de-perros-circulo': [0.5, 0.35],
  'pareja-de-perros-vertical': [0.5, 0.5],
  'perro-a-lapiz-tarjeta': [0.5, 0.04],
  'pablo-con-los-peces-fondo': [0.5, 0.86],
  'pablo-con-los-peces-vertical': [0.75, 1, 1.25],
  'azulejos-vertical': [1, 0.4, 1.15],
  'elegir-piedras-tarjeta': [1, 0.55, 1.35],
}

const lista: { foto: string; forma: Forma }[] = [
  ...TECNICAS_TEXTO.map((t) => ({ foto: t.portada, forma: 'circulo' as const })),
  ...[...DESTACADAS, ...ENCARGOS.map((e) => e.foto)].map((foto) => ({ foto, forma: 'tarjeta' as const })),
  ...[...VISTAS.map((v) => v.foto), ...Object.values(FONDOS)].map((foto) => ({ foto, forma: 'fondo' as const })),
  ...TALLER.map((t) => ({ foto: t.foto, forma: 'vertical' as const })),
  ...Object.values(PROCESOS).flatMap((p) => p.pasos.map(({ foto }) => ({ foto, forma: p.forma }))),
]

export const idRecorte = (foto: string, forma: Forma) => `${foto}-${forma}`

export const RECORTES = [...new Map(lista.map((r) => [idRecorte(r.foto, r.forma), r])).values()]
