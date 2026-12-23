import { useEffect, useState } from 'react'
import { Banda } from '../componentes/Banda.tsx'
import { Imagen } from '../componentes/Imagen.tsx'
import { Proceso } from '../componentes/Proceso.tsx'
import { useVisor } from '../componentes/useVisor.tsx'
import { whatsapp } from '../datos/contacto.ts'
import { ENCARGOS, PRECIO_OBRA, PROCESOS, rutaTecnica, TECNICAS_TEXTO, tecnicaTexto } from '../datos/contenido.ts'
import { OBRAS, TECNICAS, type Tecnica } from '../datos/obras.ts'
import { rutaFicha } from '../datos/sitio.ts'
import s from './Obras.module.css'

// En «Todas» se alternan las técnicas, para que no salgan seguidas las que más obras tienen.
const porTecnica = TECNICAS_TEXTO.map((t) => OBRAS.filter((o) => o.tecnica === t.id))
const TODAS = Array.from({ length: Math.max(...porTecnica.map((g) => g.length)) }, (_, i) =>
  porTecnica.flatMap((g) => g[i] ?? []),
).flat()
const TANDA = 32

/** Antes cada técnica era /obras?tecnica=acuarela. Esos enlaces llevan ahora a su página. */
function useEnlacesAntiguos() {
  useEffect(() => {
    const pedida = new URLSearchParams(location.search).get('tecnica')
    const t = TECNICAS_TEXTO.find((x) => x.id === pedida)
    if (t) location.replace(rutaTecnica(t))
  }, [])
}

/** La galería entera o, con `tecnica`, la página de esa técnica. */
export function Obras({ tecnica }: { tecnica?: Tecnica }) {
  const t = tecnica && tecnicaTexto(tecnica)
  const obras = tecnica ? OBRAS.filter((o) => o.tecnica === tecnica) : TODAS
  // Las páginas de técnica salen completas: así los buscadores encuentran desde ellas todas las obras.
  const [cuantas, setCuantas] = useState(tecnica ? obras.length : TANDA)
  const { alPulsar, visor } = useVisor(obras)
  const encargo = t && ENCARGOS.find((e) => e.id === t.encargo)
  useEnlacesAntiguos()
  return (
    <>
      <Banda titulo={t ? t.nombre : 'Mis obras'} fondo="obras">
        {t ? t.texto : `Obra original. ${PRECIO_OBRA}.`}
      </Banda>
      <section className="bloque">
        <nav aria-label="Técnicas">
          <ul className={s.filtros}>
            <li>
              <a href="/obras" aria-current={tecnica ? undefined : 'page'}>
                Todas
              </a>
            </li>
            {TECNICAS_TEXTO.map((x) => (
              <li key={x.id}>
                <a href={rutaTecnica(x)} aria-current={x === t ? 'page' : undefined}>
                  {x.nombre}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className={s.obras}>
          {obras.slice(0, cuantas).map((o, i) => (
            <li key={o.slug}>
              <a href={rutaFicha(o.slug)} onClick={alPulsar(o)}>
                <Imagen obra={o} sizes="(max-width: 48rem) 46vw, 23rem" prioridad={i < 3} alt="" />
                <span>
                  <strong>{o.titulo}</strong>
                  {TECNICAS[o.tecnica]}
                </span>
              </a>
            </li>
          ))}
        </ul>
        {cuantas < obras.length && (
          <p className={s.mas}>
            <button type="button" className="boton" onClick={() => setCuantas(cuantas + TANDA)}>
              Ver más obras
            </button>
          </p>
        )}
      </section>
      {t && (t.proceso || encargo) && (
        <section className="bloque gris">
          {t.proceso ? (
            <Proceso {...PROCESOS[t.proceso]} />
          ) : (
            encargo && (
              <div className="titular">
                <h2>{encargo.nombre === t.nombre ? `${t.nombre} por encargo` : encargo.nombre}</h2>
                <p>{encargo.texto}</p>
              </div>
            )
          )}
          {encargo && (
            <p className={s.mas}>
              <a className="boton" href={whatsapp(encargo.mensaje)}>
                {encargo.boton} · {encargo.precio}
              </a>
            </p>
          )}
        </section>
      )}
      {visor}
    </>
  )
}
