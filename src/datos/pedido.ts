import { whatsapp } from './contacto.ts'
import { ENCARGOS, PRECIO_OBRA, tecnicaTexto } from './contenido.ts'
import { type Obra, TECNICAS } from './obras.ts'
import { enlaceFicha } from './sitio.ts'

const RETRATO = ENCARGOS.find((e) => e.id === 'mascotas')!

/** «Pez de nácar, acuarela de Pablo de Barrio»: título de la ficha y texto de su imagen. */
export const descripcionImagen = (o: Obra) =>
  `${o.titulo}, ${tecnicaTexto(o.tecnica)?.pieza ?? 'obra'} ${o.tecnica === 'mascotas' ? 'por' : 'de'} Pablo de Barrio`

/** Lo que se lee de una obra y cómo se pide. Los retratos de mascotas se encargan, no se compran. */
export function pedido(o: Obra) {
  const retrato = o.tecnica === 'mascotas'
  return {
    tecnica: [TECNICAS[o.tecnica], o.medidas, o.anio].filter(Boolean).join(', '),
    precio: o.precio ? `${o.precio} €` : retrato ? RETRATO.precio : PRECIO_OBRA,
    boton: retrato ? RETRATO.boton : 'Pedir esta obra',
    // Con el enlace, Pablo ve en WhatsApp de qué obra se trata.
    href: whatsapp(
      retrato ? RETRATO.mensaje : `Hola, DEBARRIO. Me interesa la obra «${o.titulo}»: ${enlaceFicha(o.slug)}`,
    ),
  }
}
