import pablo from '../assets/pablo.webp'
import { Banda } from '../componentes/Banda.tsx'
import { BIOGRAFIA, MARCA } from '../datos/contenido.ts'
import s from './QuienSoy.module.css'

export function QuienSoy() {
  return (
    <>
      <Banda titulo="Quién soy" fondo="horizonte-verde">
        {MARCA.proyecto}
      </Banda>
      <section className={`bloque ${s.biografia}`}>
        <img
          src={pablo}
          width={1254}
          height={1254}
          alt="Pablo de espaldas, con el pelo rosa, frente a un muro pintado con la firma DEBARRIO"
        />
        <div>
          <h2>Pablo de Barrio</h2>
          {BIOGRAFIA.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className={s.botones}>
            <a className="boton" href="./obras.html">
              Ver mis obras
            </a>
            <a href="./contacto.html">Escribirme</a>
          </p>
        </div>
      </section>
      <section className={s.lema}>
        <p>{MARCA.lema}</p>
      </section>
    </>
  )
}
