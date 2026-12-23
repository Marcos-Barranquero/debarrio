import { useEffect, useRef, useState } from 'react'
import { CONTACTO, whatsapp } from '../datos/contacto.ts'
import { MENU, type Pagina } from '../datos/menu.ts'
import s from './Cabecera.module.css'
import { Firma } from './Firma.tsx'
import {
  CaretDownIcon,
  EnvelopeSimpleIcon,
  InstagramLogoIcon,
  ListIcon,
  PhoneIcon,
  WhatsappLogoIcon,
  XIcon,
} from './iconos.ts'

const telefono = `tel:${CONTACTO.telefono.replaceAll(' ', '')}`

function Redes() {
  return (
    <>
      <a href={CONTACTO.instagram} aria-label="Instagram">
        <InstagramLogoIcon size={20} />
      </a>
      <a href={whatsapp('Hola, DEBARRIO. Quiero información sobre:')} aria-label="WhatsApp">
        <WhatsappLogoIcon size={20} />
      </a>
    </>
  )
}

export function Cabecera({ pagina }: { pagina: Pagina }) {
  const lateral = useRef<HTMLDialogElement>(null)
  const [fija, setFija] = useState(false)

  useEffect(() => {
    const leer = () => setFija(scrollY > 60)
    leer()
    addEventListener('scroll', leer, { passive: true })
    // Tocar fuera cierra el menú. Con teclado, <dialog> ya se cierra con Escape.
    const menu = lateral.current
    const tocar = (e: MouseEvent) => e.target === menu && menu?.close()
    menu?.addEventListener('click', tocar)
    // Si se gira la tableta con el menú abierto, el lateral ya no hace falta.
    const ancha = matchMedia('(min-width: 60.01rem)')
    const cerrar = () => lateral.current?.close()
    ancha.addEventListener('change', cerrar)
    return () => {
      removeEventListener('scroll', leer)
      menu?.removeEventListener('click', tocar)
      ancha.removeEventListener('change', cerrar)
    }
  }, [])

  const actual = (id: Pagina) => (id === pagina ? 'page' : undefined)
  return (
    <>
      <a className={s.saltar} href={`${location.pathname}${location.search}#contenido`}>
        Saltar al contenido
      </a>
      <aside className={s.superior} aria-label="Contacto rápido">
        <div>
          <a href={telefono}>
            <PhoneIcon size={16} weight="fill" /> {CONTACTO.telefono}
          </a>
          <a href={`mailto:${CONTACTO.email}`}>
            <EnvelopeSimpleIcon size={16} weight="fill" /> {CONTACTO.email}
          </a>
          <span className={s.redes}>
            <Redes />
          </span>
        </div>
      </aside>
      <header className={s.cabecera} data-fija={fija}>
        <div className={s.barra}>
          <a className={s.firma} href="./index.html" aria-label="DEBARRIO, inicio">
            <Firma />
          </a>
          <nav className={s.menu} aria-label="Principal">
            <ul>
              {MENU.map((m) => (
                <li key={m.id}>
                  <a href={m.href} aria-current={actual(m.id)}>
                    {m.nombre}
                    {m.hijos && <CaretDownIcon size={12} weight="bold" />}
                  </a>
                  {m.hijos && (
                    <ul>
                      {m.hijos.map((h) => (
                        <li key={h.href}>
                          <a href={h.href}>{h.nombre}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className={s.abrir}
            aria-label="Abrir el menú"
            onClick={() => lateral.current?.showModal()}
          >
            <ListIcon size={30} />
          </button>
        </div>
      </header>

      <dialog ref={lateral} className={s.lateral} aria-label="Menú">
        <div className={s.panel}>
          <div className={s.panelAlto}>
            <span className={s.firma}>
              <Firma />
            </span>
            <button type="button" aria-label="Cerrar el menú" onClick={() => lateral.current?.close()}>
              <XIcon size={26} />
            </button>
          </div>
          <nav aria-label="Menú móvil">
            <ul>
              {MENU.map((m) => (
                <li key={m.id}>
                  <a href={m.href} aria-current={actual(m.id)}>
                    {m.nombre}
                  </a>
                  {m.hijos && (
                    <ul>
                      {m.hijos.map((h) => (
                        <li key={h.href}>
                          <a href={h.href}>{h.nombre}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <p className={s.panelBajo}>
            <a href={telefono}>{CONTACTO.telefono}</a>
            <span className={s.redes}>
              <Redes />
            </span>
          </p>
        </div>
      </dialog>

      <aside aria-label="WhatsApp">
        <a
          className={s.flotante}
          href={whatsapp('Hola, DEBARRIO. Quiero información sobre:')}
          aria-label="Escribir por WhatsApp"
        >
          <WhatsappLogoIcon size={32} weight="fill" />
        </a>
      </aside>
    </>
  )
}
