import { lazy, Suspense, useState } from 'react'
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
  return { abrir: (o: Obra) => setAbierta(o.slug), visor }
}
