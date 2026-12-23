import generados from '../datos/recortes.generado.json'
import { type Forma, idRecorte } from '../datos/recortes.ts'

interface Props {
  foto: string
  forma: Forma
  sizes: string
  alt?: string
  prioridad?: boolean
  /** Punto horizontal que no se debe cortar. */
  centro?: string
}

const datos = generados as Record<string, { ancho: number; alto: number; color: string; anchos: number[] }>

/** Miniatura, fondo o foto del taller, sin marca de agua. */
export function Recorte({ foto, forma, sizes, alt = '', prioridad = false, centro = '50%' }: Props) {
  const id = idRecorte(foto, forma)
  const r = datos[id]
  if (!r) throw new Error(`Falta el recorte "${id}": ejecuta "pnpm obras"`)
  const ruta = (ancho: number, ext: string) => `${import.meta.env.BASE_URL}recortes/${id}-${ancho}.${ext}`
  const fuentes = (ext: string) => r.anchos.map((a) => `${ruta(a, ext)} ${a}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={fuentes('avif')} sizes={sizes} />
      <img
        srcSet={fuentes('webp')}
        sizes={sizes}
        src={ruta(r.ancho, 'webp')}
        width={r.ancho}
        height={r.alto}
        alt={alt}
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : 'auto'}
        draggable={false}
        style={{ background: r.color, objectPosition: `${centro} 50%` }}
      />
    </picture>
  )
}
