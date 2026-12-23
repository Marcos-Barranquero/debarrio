import type { Obra } from '../datos/obras.ts'

export const rutaObra = (o: Obra, ancho: number, ext: string) =>
  `${import.meta.env.BASE_URL}obras/${o.slug}-${ancho}.${ext}`

interface Props {
  obra: Obra
  sizes: string
  prioridad?: boolean
  className?: string
  alt?: string
}

export function Imagen({ obra, sizes, prioridad = false, className, alt = obra.titulo }: Props) {
  const fuentes = (ext: string) => obra.anchos.map((a) => `${rutaObra(obra, a, ext)} ${a}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={fuentes('avif')} sizes={sizes} />
      <img
        className={className}
        srcSet={fuentes('webp')}
        sizes={sizes}
        src={rutaObra(obra, obra.anchos.at(-1)!, 'webp')}
        width={obra.ancho}
        height={obra.alto}
        alt={alt}
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : 'auto'}
        draggable={false}
        style={{ background: obra.color }}
      />
    </picture>
  )
}
