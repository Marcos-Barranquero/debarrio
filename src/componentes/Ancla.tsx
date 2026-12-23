import { useEffect } from 'react'

/** Al llegar con #sección, el navegador la busca antes de que React la pinte. Aquí se repite el salto. */
export function Ancla() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return null
}
