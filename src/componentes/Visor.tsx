import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import type { Obra } from '../datos/obras.ts'
import { pedido } from '../datos/pedido.ts'
import { Compartir } from './Compartir.tsx'
import { rutaObra } from './Imagen.tsx'
import s from './Visor.module.css'

interface Props {
  obras: Obra[]
  indice: number
  alCerrar: () => void
  alCambiar?: (indice: number) => void
}

export default function Visor({ obras, indice, alCerrar, alCambiar }: Props) {
  return (
    <Lightbox
      open
      close={alCerrar}
      index={indice}
      on={{ view: ({ index }) => alCambiar?.(index) }}
      plugins={[Zoom]}
      className={s.visor}
      labels={{
        Previous: 'Obra anterior',
        Next: 'Obra siguiente',
        Close: 'Cerrar',
        'Zoom in': 'Acercar',
        'Zoom out': 'Alejar',
      }}
      controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
      slides={obras.map((o) => ({
        src: rutaObra(o, o.anchos.at(-1)!, 'webp'),
        alt: o.titulo,
        width: o.ancho,
        height: o.alto,
        srcSet: o.anchos.map((a) => ({
          src: rutaObra(o, a, 'webp'),
          width: a,
          height: Math.round((a * o.alto) / o.ancho),
        })),
      }))}
      render={{
        controls: () => {
          const o = obras[indice]
          const p = pedido(o)
          return (
            <div className={s.ficha}>
              <p>
                <strong>{o.titulo}</strong>
                <span>
                  {p.tecnica}. {p.precio}
                </span>
              </p>
              <div>
                <Compartir obra={o} />
                <a href={p.href}>{p.boton}</a>
              </div>
            </div>
          )
        },
      }}
    />
  )
}
