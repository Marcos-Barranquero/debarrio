import { useState } from 'react'
import type { Obra } from '../datos/obras.ts'
import { enlaceFicha } from '../datos/sitio.ts'
import { ShareNetworkIcon } from './iconos.ts'

/** Abre el menú de compartir del móvil o, si no lo hay, copia el enlace de la obra. */
export function Compartir({ obra, className }: { obra: Obra; className?: string }) {
  const [aviso, setAviso] = useState('')
  const compartir = async () => {
    const url = enlaceFicha(obra.slug)
    try {
      if (navigator.share) await navigator.share({ title: `${obra.titulo} · DEBARRIO`, url })
      else {
        await navigator.clipboard.writeText(url)
        setAviso('Enlace copiado')
        setTimeout(() => setAviso(''), 2500)
      }
    } catch (e) {
      // Cerrar el menú de compartir no es un error.
      if ((e as Error).name !== 'AbortError') setAviso('No se ha podido copiar')
    }
  }
  return (
    <button type="button" className={className} onClick={compartir}>
      <ShareNetworkIcon size={20} weight="bold" />
      <span aria-live="polite">{aviso || 'Compartir'}</span>
    </button>
  )
}
