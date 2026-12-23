import type { ReactNode } from 'react'
import { obra } from '../datos/obras.ts'
import s from './Banda.module.css'
import { Imagen } from './Imagen.tsx'

/** Banda de título de las páginas interiores. */
export function Banda({ titulo, fondo, children }: { titulo: string; fondo: string; children: ReactNode }) {
  return (
    <section className={s.banda}>
      <Imagen obra={obra(fondo)} sizes="100vw" prioridad alt="" />
      <div>
        <h1>{titulo}</h1>
        <p>{children}</p>
      </div>
    </section>
  )
}
