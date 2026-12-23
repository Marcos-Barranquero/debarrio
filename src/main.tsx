import '@fontsource-variable/josefin-sans/wght.css'
import '@fontsource-variable/open-sans/wght.css'
import './estilos.css'
import { type ComponentType, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Ancla } from './componentes/Ancla.tsx'
import { Cabecera } from './componentes/Cabecera.tsx'
import { Pie } from './componentes/Pie.tsx'
import type { Pagina } from './datos/menu.ts'
import { Contacto } from './paginas/Contacto.tsx'
import { Inicio } from './paginas/Inicio.tsx'
import { Obras } from './paginas/Obras.tsx'
import { QuienSoy } from './paginas/QuienSoy.tsx'

const PAGINAS: Record<Pagina, ComponentType> = {
  inicio: Inicio,
  'quien-soy': QuienSoy,
  obras: Obras,
  contacto: Contacto,
}

// Cada HTML dice qué página es en data-pagina.
const raiz = document.getElementById('raiz')!
const pagina = raiz.dataset.pagina as Pagina
const Contenido = PAGINAS[pagina]

createRoot(raiz).render(
  <StrictMode>
    <Cabecera pagina={pagina} />
    <main id="contenido">
      <Contenido />
    </main>
    <Pie />
    <Ancla />
  </StrictMode>,
)
