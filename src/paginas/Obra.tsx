import { Compartir } from '../componentes/Compartir.tsx'
import { Imagen } from '../componentes/Imagen.tsx'
import { useVisor } from '../componentes/useVisor.tsx'
import { rutaTecnica, tecnicaTexto } from '../datos/contenido.ts'
import { OBRAS, obra } from '../datos/obras.ts'
import { descripcionImagen, pedido } from '../datos/pedido.ts'
import { rutaFicha } from '../datos/sitio.ts'
import s from './Obra.module.css'

/** Ficha de una obra, con su propia dirección para poder compartirla. */
export function Obra({ slug }: { slug: string }) {
  const o = obra(slug)
  const mismas = OBRAS.filter((x) => x.tecnica === o.tecnica)
  const i = mismas.indexOf(o)
  const otras = [...mismas.slice(i + 1), ...mismas.slice(0, i)].slice(0, 4)
  const tecnica = tecnicaTexto(o.tecnica)
  const { abrir, visor } = useVisor([o, ...otras])
  const p = pedido(o)
  return (
    <>
      <section className={`bloque ${s.ficha}`}>
        <button type="button" className={s.imagen} aria-label="Ampliar la imagen" onClick={() => abrir(o)}>
          <Imagen obra={o} sizes="(max-width: 60rem) 92vw, 42rem" prioridad alt={descripcionImagen(o)} />
        </button>
        <div>
          {tecnica && (
            <a className={s.volver} href={rutaTecnica(tecnica)}>
              {tecnica.nombre}
            </a>
          )}
          <h1>{o.titulo}</h1>
          <p>{p.tecnica}</p>
          <p className={s.precio}>{p.precio}</p>
          {o.texto && <p>{o.texto}</p>}
          <p>Pieza original de Pablo de Barrio. Madrid, con envíos a toda España.</p>
          <p className={s.botones}>
            <a className="boton" href={p.href}>
              {p.boton}
            </a>
            <Compartir obra={o} className={s.compartir} />
          </p>
        </div>
      </section>
      {tecnica && otras.length > 0 && (
        <section className="bloque gris">
          <div className="titular">
            <h2>Más {tecnica.nombre.toLowerCase()}</h2>
          </div>
          <ul className={s.otras}>
            {otras.map((x) => (
              <li key={x.slug}>
                <a href={rutaFicha(x.slug)}>
                  <Imagen obra={x} sizes="(max-width: 48rem) 46vw, 17rem" alt="" />
                  {x.titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {visor}
    </>
  )
}
