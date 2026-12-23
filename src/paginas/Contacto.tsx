import type { SubmitEvent } from 'react'
import { Banda } from '../componentes/Banda.tsx'
import { EnvelopeSimpleIcon, InstagramLogoIcon, PhoneIcon } from '../componentes/iconos.ts'
import { CONTACTO, whatsapp } from '../datos/contacto.ts'
import { ENCARGOS } from '../datos/contenido.ts'
import s from './Contacto.module.css'

const VIAS = [
  {
    Icono: PhoneIcon,
    nombre: 'Teléfono',
    texto: 'Llámame y lo hablamos.',
    dato: CONTACTO.telefono,
    href: `tel:${CONTACTO.telefono.replaceAll(' ', '')}`,
  },
  {
    Icono: EnvelopeSimpleIcon,
    nombre: 'Correo',
    texto: 'Mándame fotos, medidas o ideas.',
    dato: CONTACTO.email,
    href: `mailto:${CONTACTO.email}`,
  },
  {
    Icono: InstagramLogoIcon,
    nombre: 'Instagram',
    texto: 'Mira en qué estoy trabajando.',
    dato: 'deb4rrio',
    href: CONTACTO.instagram,
  },
]

interface Mensaje {
  nombre: string
  asunto: string
  mensaje: string
}

/** No hay servidor: el formulario prepara el mensaje y lo abre en WhatsApp o en el correo. */
export function enlaceDelMensaje(via: 'whatsapp' | 'correo', { nombre, asunto, mensaje }: Mensaje) {
  const texto = `Hola, DEBARRIO. Soy ${nombre}. Asunto: ${asunto}.\n\n${mensaje}`
  if (via === 'whatsapp') return whatsapp(texto)
  return `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`
}

function enviar(e: SubmitEvent<HTMLFormElement>) {
  e.preventDefault()
  const datos = Object.fromEntries(new FormData(e.currentTarget)) as unknown as Mensaje
  const boton = e.nativeEvent.submitter as HTMLButtonElement | null
  if (boton?.value === 'correo') location.href = enlaceDelMensaje('correo', datos)
  else window.open(enlaceDelMensaje('whatsapp', datos), '_blank', 'noopener')
}

export function Contacto() {
  return (
    <>
      <Banda titulo="Contacto" fondo="pez-de-rio">
        Pregunta por una obra o encarga la tuya. Madrid, con envíos a toda España.
      </Banda>
      <section className="bloque">
        <ul className={s.vias}>
          {VIAS.map(({ Icono, ...v }) => (
            <li key={v.nombre}>
              <Icono size={34} />
              <h2>{v.nombre}</h2>
              <p>{v.texto}</p>
              <a href={v.href}>{v.dato}</a>
            </li>
          ))}
        </ul>
      </section>
      <section className="bloque gris">
        <div className="titular">
          <h2>Escríbeme</h2>
          <p>Rellena los datos y se abrirá tu WhatsApp o tu correo con el mensaje preparado.</p>
        </div>
        <form className={s.formulario} onSubmit={enviar}>
          <label>
            Nombre
            <input name="nombre" autoComplete="name" required />
          </label>
          <label>
            Asunto
            <select name="asunto">
              <option>Comprar una obra</option>
              {ENCARGOS.map((e) => (
                <option key={e.id}>{e.nombre}</option>
              ))}
              <option>Otra consulta</option>
            </select>
          </label>
          <label className={s.ancho}>
            Mensaje
            <textarea name="mensaje" rows={6} required />
          </label>
          <div className={s.ancho}>
            <button type="submit" className="boton" value="whatsapp">
              Seguir en WhatsApp
            </button>
            <button type="submit" className="boton secundario" value="correo">
              Seguir por correo
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
