import '@fontsource-variable/league-spartan/wght.css'
import './pez.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Ancla } from '../comun/Ancla.tsx'
import { Contacto } from './Contacto.tsx'
import { Encargos } from './Encargos.tsx'
import { Pablo } from './Pablo.tsx'
import { Portada } from './Portada.tsx'
import { Seleccion } from './Seleccion.tsx'
import { Tecnicas } from './Tecnicas.tsx'

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <main>
      <Portada />
      <Tecnicas />
      <Seleccion />
      <Encargos />
      <Pablo />
    </main>
    <Contacto />
    <Ancla />
  </StrictMode>,
)
