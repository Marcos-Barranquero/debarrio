import '@fontsource-variable/league-spartan/wght.css'
import './pez.css'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Imagen } from '../comun/Imagen.tsx'
import { useVisor } from '../comun/useVisor.tsx'
import { TECNICAS_TEXTO } from '../datos/contenido.ts'
import { OBRAS, type Tecnica } from '../datos/obras.ts'
import { Cabecera } from './Cabecera.tsx'
import { Contacto } from './Contacto.tsx'
import s from './obras.module.css'

const TODAS = OBRAS.filter((o) => o.tecnica !== 'encargo')
const inicial = TECNICAS_TEXTO.find((t) => t.id === new URLSearchParams(location.search).get('tecnica'))?.id ?? null

function Obras() {
  const [tecnica, setTecnica] = useState<Tecnica | null>(inicial)
  const visibles = tecnica ? TODAS.filter((o) => o.tecnica === tecnica) : TODAS
  const { abrir, visor } = useVisor(visibles)
  const texto = TECNICAS_TEXTO.find((t) => t.id === tecnica)

  const filtrar = (t: Tecnica | null) => {
    setTecnica(t)
    history.replaceState(null, '', t ? `?tecnica=${t}` : location.pathname)
  }

  return (
    <>
      <Cabecera base="./" />
      <main className={s.pagina}>
        <div className={s.intro}>
          <h1>Obra original</h1>
          <p>{texto?.texto ?? 'Elige tu obra y pídela por WhatsApp.'} Desde 30{"\u00a0"}€.</p>
        </div>
        <div className={s.filtros} role="group" aria-label="Filtrar por técnica">
          <button type="button" aria-pressed={!tecnica} onClick={() => filtrar(null)}>Todas</button>
          {TECNICAS_TEXTO.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === tecnica} onClick={() => filtrar(t.id)}>{t.nombre}</button>
          ))}
        </div>
        <ul className={s.obras}>
          {visibles.map((o, i) => (
            <li key={o.slug}>
              <button type="button" onClick={() => abrir(o)}>
                <Imagen obra={o} sizes="(max-width: 52rem) 46vw, 30vw" prioridad={i < 4} alt="" />
                <span>{o.titulo}</span>
              </button>
            </li>
          ))}
        </ul>
        {visor}
      </main>
      <Contacto />
    </>
  )
}

createRoot(document.getElementById('raiz')!).render(<StrictMode><Obras /></StrictMode>)
