import { Firma } from '../comun/Firma.tsx'
import s from './Cabecera.module.css'

/** En la página de obras los enlaces vuelven a la portada. */
export function Cabecera({ base = '' }: { base?: string }) {
  return (
    <header className={s.cabecera}>
      <a className={s.firma} href={base || '#inicio'} aria-label="DEBARRIO, inicio">
        <Firma />
      </a>
      <nav aria-label="Principal">
        <a href="./obras.html">Obra original</a>
        <a href={`${base}#encargos`}>Encargos</a>
        <a href={`${base}#pablo`}>Pablo</a>
        <a href="#contacto">Contacto</a>
      </nav>
    </header>
  )
}
