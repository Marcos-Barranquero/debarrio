import type { ComponentType } from 'react'
import { Cabecera } from './componentes/Cabecera.tsx'
import { Pie } from './componentes/Pie.tsx'
import type { Tecnica } from './datos/obras.ts'
import type { Ruta } from './datos/rutas.ts'
import { Contacto } from './paginas/Contacto.tsx'
import { Inicio } from './paginas/Inicio.tsx'
import { Obra } from './paginas/Obra.tsx'
import { Obras } from './paginas/Obras.tsx'
import { QuienSoy } from './paginas/QuienSoy.tsx'

type Props = Pick<Ruta, 'pagina' | 'id'>

const PAGINAS: Record<Ruta['pagina'], ComponentType<{ id?: string }>> = {
  inicio: Inicio,
  'quien-soy': QuienSoy,
  obras: ({ id }) => <Obras tecnica={id as Tecnica | undefined} />,
  contacto: Contacto,
  obra: ({ id }) => <Obra slug={id!} />,
}

export function App({ pagina, id }: Props) {
  const Contenido = PAGINAS[pagina]
  return (
    <>
      <Cabecera pagina={pagina === 'obra' ? 'obras' : pagina} />
      <main id="contenido">
        <Contenido id={id} />
      </main>
      <Pie />
    </>
  )
}
