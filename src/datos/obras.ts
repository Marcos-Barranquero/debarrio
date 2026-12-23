import generadas from './obras.generado.json'
import fichas from './obras.json'

export const TECNICAS = {
  acuarela: 'Acuarela',
  acrilico: 'Acrílico',
  oleo: 'Óleo',
  grabado: 'Grabado y estampa',
  dibujo: 'Dibujo',
  bajorrelieve: 'Bajorrelieve',
  escultura: 'Escultura y upcycling',
  mascotas: 'Retrato de mascota',
  encargo: 'Encargo',
} as const

export type Tecnica = keyof typeof TECNICAS

export interface Obra {
  slug: string
  titulo: string
  tecnica: Tecnica
  medidas: string | null
  precio: number | null
  disponible: boolean
  /** Dos o tres frases sobre la obra. */
  texto?: string
  anio?: number
  /** Ficha con datos inventados o sin completar. */
  provisional?: boolean
  ancho: number
  alto: number
  color: string
  anchos: number[]
}

type Ficha = Omit<Obra, 'ancho' | 'alto' | 'color' | 'anchos'>

const imagenes = generadas as Record<string, Pick<Obra, 'ancho' | 'alto' | 'color' | 'anchos'>>

export const OBRAS: Obra[] = (fichas as Ficha[]).flatMap((f) => {
  const g = imagenes[f.slug]
  if (!g) return []
  const { ancho, alto, color, anchos } = g
  return [{ ...f, ancho, alto, color, anchos }]
})

export const obra = (slug: string) => {
  const encontrada = OBRAS.find((o) => o.slug === slug)
  if (!encontrada) throw new Error(`No existe la obra "${slug}"`)
  return encontrada
}
