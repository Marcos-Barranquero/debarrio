import '@fontsource-variable/josefin-sans/wght.css'
import '@fontsource-variable/open-sans/wght.css'
import './estilos.css'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { App } from './App.tsx'
import type { Ruta } from './datos/rutas.ts'

// El HTML ya trae la página escrita (src/servidor.tsx). Aquí React la pone en marcha.
const raiz = document.getElementById('raiz')!

hydrateRoot(
  raiz,
  <StrictMode>
    <App pagina={raiz.dataset.pagina as Ruta['pagina']} id={raiz.dataset.id} />
  </StrictMode>,
)
