import { CONTACTO } from '../datos/contacto.ts'
import { ENCARGOS, MARCA } from '../datos/contenido.ts'
import { MENU } from '../datos/menu.ts'
import { Firma } from './Firma.tsx'
import s from './Pie.module.css'

export function Pie() {
  return (
    <footer className={s.pie}>
      <div className={s.columnas}>
        <div>
          <Firma className={s.firma} />
          <p>{MARCA.oferta}</p>
          <p>
            <a href={`tel:${CONTACTO.telefono.replaceAll(' ', '')}`}>{CONTACTO.telefono}</a>
            <br />
            <a href={`mailto:${CONTACTO.email}`}>{CONTACTO.email}</a>
            <br />
            <a href={CONTACTO.instagram}>Instagram: deb4rrio</a>
          </p>
        </div>
        <div>
          <h2>Enlaces</h2>
          <ul>
            {MENU.map((m) => (
              <li key={m.id}>
                <a href={m.href}>{m.nombre}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Encargos</h2>
          <ul>
            {ENCARGOS.map((e) => (
              <li key={e.id}>
                <a href="./index.html#encargos">{e.nombre}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={s.final}>
        {MARCA.nombre}. {MARCA.disciplinas}.
      </p>
    </footer>
  )
}
