import { useSyncExternalStore } from 'react'

/** Si se cumple una media query. En el HTML ya escrito, donde aún no se sabe, dice que no. */
export function useMedia(consulta: string) {
  return useSyncExternalStore(
    (avisar) => {
      const m = matchMedia(consulta)
      m.addEventListener('change', avisar)
      return () => m.removeEventListener('change', avisar)
    },
    () => matchMedia(consulta).matches,
    () => false,
  )
}
