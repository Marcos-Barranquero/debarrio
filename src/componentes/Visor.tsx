import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import { whatsapp } from '../datos/contacto.ts'
import { ENCARGOS, PRECIO_OBRA } from '../datos/contenido.ts'
import { type Obra, TECNICAS } from '../datos/obras.ts'
import { rutaObra } from './Imagen.tsx'
import s from './Visor.module.css'

const RETRATO = ENCARGOS.find((e) => e.id === 'mascotas')!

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
          const esRetrato = o.tecnica === 'mascotas'
          return (
            <div className={s.ficha}>
              <p>
                <strong>{o.titulo}</strong>
                <span>
                  {TECNICAS[o.tecnica]}
                  {o.medidas && `, ${o.medidas}`}.{' '}
                  {o.precio ? `${o.precio} €` : esRetrato ? RETRATO.precio : PRECIO_OBRA}
                </span>
              </p>
              <a href={whatsapp(esRetrato ? RETRATO.mensaje : `Hola, DEBARRIO. Me interesa la obra «${o.titulo}».`)}>
                {esRetrato ? RETRATO.boton : 'Pedir esta obra'}
              </a>
            </div>
          )
        },
      }}
    />
  )
}
