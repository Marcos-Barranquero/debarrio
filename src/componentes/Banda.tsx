import type { ReactNode } from 'react'
import { FONDOS } from '../datos/contenido.ts'
import s from './Banda.module.css'
import { Recorte } from './Recorte.tsx'

/** Banda de título de las páginas interiores. */
export function Banda({
  titulo,
  fondo,
  children,
}: {
  titulo: string
  fondo: keyof typeof FONDOS
  children: ReactNode
}) {
  return (
    <section className={s.banda}>
      <Recorte foto={FONDOS[fondo]} forma="fondo" sizes="100vw" prioridad />
      <div>
        <h1>{titulo}</h1>
        <p>{children}</p>
      </div>
    </section>
  )
}
