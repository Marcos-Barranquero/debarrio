import { lazy, type MouseEvent, Suspense, useState } from 'react'
import type { Obra } from '../datos/obras.ts'

const Visor = lazy(() => import('./Visor.tsx'))

/** Abre cualquier lista de obras a pantalla completa. El visor solo se descarga al usarlo. */
export function useVisor(obras: Obra[]) {
  const [abierta, setAbierta] = useState<string | null>(null)
  const indice = obras.findIndex((o) => o.slug === abierta)
  const visor = indice >= 0 && (
    <Suspense fallback={null}>
      <Visor
        obras={obras}
        indice={indice}
        alCerrar={() => setAbierta(null)}
        alCambiar={(i) => setAbierta(obras[i].slug)}
      />
    </Suspense>
  )
  const abrir = (o: Obra) => setAbierta(o.slug)
  /** Para los enlaces a una ficha: el clic normal abre el visor. Los buscadores y «abrir en otra pestaña» van a la ficha. */
  const alPulsar = (o: Obra) => (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    abrir(o)
  }
  return { abrir, alPulsar, visor }
}
