import { useEffect, useRef, useState } from 'react'
import { Imagen } from '../comun/Imagen.tsx'
import { useVisor } from '../comun/useVisor.tsx'
import type { Obra } from '../datos/obras.ts'
import type { PLANTAS } from './plantas.ts'
import s from './Planta.module.css'

const proporcion = (o: Obra) => o.ancho / o.alto

export function Planta({ planta }: { planta: (typeof PLANTAS)[number] }) {
  const { abrir, visor } = useVisor(planta.obras)
  const ref = useRef<HTMLElement>(null)
  const [subidas, setSubidas] = useState(false)

  // Las persianas se suben solas la primera vez que la planta llega a pantalla.
  useEffect(() => {
    const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSubidas(true); ojo.disconnect() } }, { rootMargin: '0px 0px -38% 0px' })
    ojo.observe(ref.current!)
    return () => ojo.disconnect()
  }, [])

  const pares = [planta.ventanas.slice(0, 2), planta.ventanas.slice(2)].filter((p) => p.length)
  return (
    <section ref={ref} id={planta.id} className={s.planta} aria-labelledby={`t-${planta.id}`}>
      <div className={s.toldo}><h2 id={`t-${planta.id}`}>{planta.nombre}</h2></div>
      <div className={s.fila}>
        <p>{planta.texto}</p>
        <button type="button" className={s.cinta} onClick={() => setSubidas(!subidas)}>{subidas ? 'Bajar las persianas' : 'Subir las persianas'}</button>
      </div>
      <div className={s.ventanas} data-subidas={subidas} data-pares={pares.length}>
        {pares.map((par, k) => (
          <div key={k} className={s.par} style={{ flexGrow: par.reduce((n, o) => n + proporcion(o), 0) }}>
            {par.map((o, i) => (
              <button
                key={o.slug} type="button" className={s.ventana} aria-label={`Ampliar ${o.titulo}`} onClick={() => abrir(o)}
                style={{ flexGrow: proporcion(o), '--orden': k * 2 + i }}
              >
                <span className={s.hueco} style={{ aspectRatio: proporcion(o) }}>
                  <Imagen obra={o} sizes="(max-width: 52rem) 50vw, 24rem" alt="" />
                  <span className={s.persiana} />
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
      {planta.obras.length > planta.ventanas.length && (
        <button type="button" className={s.todas} onClick={() => abrir(planta.obras[0])}>Ver las {planta.obras.length} obras</button>
      )}
      {visor}
    </section>
  )
}
