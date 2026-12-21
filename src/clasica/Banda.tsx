import type { ReactNode } from 'react'
import { Imagen } from '../comun/Imagen.tsx'
import { obra } from '../datos/obras.ts'
import s from './Banda.module.css'

/** Banda de título de las páginas interiores. */
export function Banda({ titulo, fondo, children }: { titulo: string; fondo: string; children: ReactNode }) {
  return (
    <section className={s.banda}>
      <Imagen obra={obra(fondo)} sizes="100vw" prioridad alt="" />
      <div><h1>{titulo}</h1><p>{children}</p></div>
    </section>
  )
}
