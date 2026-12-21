import { useEffect, useState } from 'react'
import { PARADAS } from './plantas.ts'
import s from './Ascensor.module.css'

/** Marca la planta en pantalla y hace que anochezca al bajar. */
export function Ascensor() {
  const [actual, setActual] = useState(0)

  useEffect(() => {
    const plantas = PARADAS.map((p) => document.getElementById(p.id)!)
    const leer = () => {
      const mitad = innerHeight / 2
      let i = plantas.findLastIndex((el) => el.getBoundingClientRect().top <= mitad)
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i = plantas.length - 1
      setActual(Math.max(0, i))
      const total = document.documentElement.scrollHeight - innerHeight
      const noche = Math.max(0, Math.min(1, (scrollY / total - 0.25) / 0.5))
      document.documentElement.style.setProperty('--noche', `${Math.round(noche * 100)}%`)
    }
    leer()
    addEventListener('scroll', leer, { passive: true })
    addEventListener('resize', leer)
    return () => { removeEventListener('scroll', leer); removeEventListener('resize', leer) }
  }, [])

  const sube = PARADAS[actual - 1]
  const baja = PARADAS[actual + 1]
  return (
    <nav className={s.ascensor} aria-label="Ascensor">
      <p className={s.visor}>{PARADAS[actual].nombre}</p>
      <ul className={s.teclas}>
        {PARADAS.map((p, i) => (
          <li key={p.id}>
            <a href={`#${p.id}`} aria-label={p.nombre} title={p.nombre} aria-current={i === actual ? 'location' : undefined}>{p.tecla}</a>
          </li>
        ))}
      </ul>
      <div className={s.flechas}>
        {sube ? <a href={`#${sube.id}`} aria-label={`Subir a ${sube.nombre}`}>Subir</a> : <span />}
        {baja ? <a href={`#${baja.id}`} aria-label={`Bajar a ${baja.nombre}`}>Bajar</a> : <span />}
      </div>
    </nav>
  )
}
