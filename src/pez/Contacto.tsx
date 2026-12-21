import { CONTACTO, whatsapp } from '../datos/contacto.ts'
import { MARCA } from '../datos/contenido.ts'
import b from './Boton.module.css'
import s from './Contacto.module.css'

export function Contacto() {
  return (
    <footer id="contacto" className={s.contacto}>
      <h2>Descubre las obras y encarga la tuya</h2>
      <div className={s.fila}>
        <a className={b.principal} href={whatsapp('Hola, DEBARRIO. Quiero información sobre:')}>Escribir por WhatsApp</a>
        <ul>
          <li><a href={CONTACTO.instagram}>Instagram: deb4rrio</a></li>
          <li><a href={`mailto:${CONTACTO.email}`}>{CONTACTO.email}</a></li>
          <li><a href={`tel:${CONTACTO.telefono.replaceAll(' ', '')}`}>{CONTACTO.telefono}</a></li>
        </ul>
        <p>{MARCA.oferta}</p>
      </div>
    </footer>
  )
}
