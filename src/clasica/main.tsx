import '@fontsource-variable/josefin-sans/wght.css'
import '@fontsource-variable/open-sans/wght.css'
import './clasica.css'
import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { Ancla } from '../comun/Ancla.tsx'
import { Cabecera } from './Cabecera.tsx'
import { Contacto } from './Contacto.tsx'
import { Inicio } from './Inicio.tsx'
import type { Pagina } from './menu.ts'
import { Obras } from './Obras.tsx'
import { Pie } from './Pie.tsx'
import { QuienSoy } from './QuienSoy.tsx'

const PAGINAS: Record<Pagina, ComponentType> = { inicio: Inicio, 'quien-soy': QuienSoy, obras: Obras, contacto: Contacto }

// Cada HTML de clasica/ dice qué página es en data-pagina.
const raiz = document.getElementById('raiz')!
const pagina = raiz.dataset.pagina as Pagina
const Contenido = PAGINAS[pagina]

createRoot(raiz).render(
  <StrictMode>
    <Cabecera pagina={pagina} />
    <main id="contenido"><Contenido /></main>
    <Pie />
    <Ancla />
  </StrictMode>,
)
