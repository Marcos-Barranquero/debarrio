import { CONTACTO } from './contacto.ts'
import { MARCA, PRECIO_OBRA, rutaTecnica, TECNICAS_TEXTO, tecnicaTexto } from './contenido.ts'
import type { Pagina } from './menu.ts'
import { OBRAS, type Obra } from './obras.ts'
import { descripcionImagen, pedido } from './pedido.ts'
import { enlace, rutaFicha } from './sitio.ts'

/** Una página de la web, con todo lo que leen los buscadores y las vistas previas. */
export interface Ruta {
  ruta: string
  pagina: Pagina | 'obra'
  /** La técnica o la obra que enseña. */
  id?: string
  titulo: string
  descripcion: string
  /** Vista previa, en public/compartir. */
  imagen: string
  /** Aún le faltan datos: no debe salir en buscadores. */
  incompleta?: boolean
  /** Datos estructurados de schema.org. */
  datos: object[]
}

const AUTOR = {
  '@type': 'Person',
  '@id': enlace('/quien-soy#pablo'),
  name: 'Pablo de Barrio',
  alternateName: MARCA.nombre,
  jobTitle: 'Artista plástico',
  url: enlace('/quien-soy'),
  sameAs: [CONTACTO.instagram],
}

const migas = (...pasos: [nombre: string, ruta: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: pasos.map(([name, ruta], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: enlace(ruta),
  })),
})

/** El precio solo va si es el de esa obra: «Desde 30 €» no lo es. Los retratos de mascotas ya tienen dueño. */
function datosObra(o: Obra) {
  const url = enlace(rutaFicha(o.slug))
  const enVenta = o.precio !== null && o.tecnica !== 'mascotas'
  return {
    '@type': enVenta ? ['VisualArtwork', 'Product'] : 'VisualArtwork',
    name: o.titulo,
    description: o.texto,
    url,
    artform: tecnicaTexto(o.tecnica)?.pieza,
    size: o.medidas ?? undefined,
    dateCreated: o.anio?.toString(),
    creator: AUTOR,
    image: {
      '@type': 'ImageObject',
      contentUrl: enlace(`/obras/${o.slug}-${o.anchos.at(-1)}.webp`),
      creator: AUTOR,
      creditText: 'Pablo de Barrio · DEBARRIO',
      copyrightNotice: '© Pablo de Barrio',
    },
    offers: enVenta
      ? {
          '@type': 'Offer',
          url,
          price: o.precio,
          priceCurrency: 'EUR',
          availability: `https://schema.org/${o.disponible ? 'InStock' : 'SoldOut'}`,
        }
      : undefined,
  }
}

function descripcionObra(o: Obra) {
  if (o.texto) return o.texto
  const { precio } = pedido(o)
  const pieza = tecnicaTexto(o.tecnica)?.pieza
  if (o.tecnica === 'mascotas')
    return `«${o.titulo}», ${pieza} por Pablo de Barrio. Encarga el tuyo a partir de fotos por ${precio}, con envíos a toda España.`
  const detalles = [pieza, o.medidas].filter(Boolean).join(', ')
  return `«${o.titulo}», ${detalles} de Pablo de Barrio. Pieza original hecha en Madrid. ${precio}, con envíos a toda España.`
}

const PRINCIPALES: Ruta[] = [
  {
    ruta: '/',
    pagina: 'inicio',
    titulo: 'DEBARRIO · Arte original de Pablo de Barrio en Madrid',
    descripcion: `Pintura, grabado, escultura y upcycling de Pablo de Barrio. Piezas únicas y creaciones por encargo ${PRECIO_OBRA.toLowerCase()}, hechas en Madrid y con envíos a toda España.`,
    imagen: 'web',
    datos: [
      { '@type': 'WebSite', name: MARCA.nombre, alternateName: 'DEBARRIO, arte de Pablo de Barrio', url: enlace('/') },
      AUTOR,
    ],
  },
  {
    ruta: '/quien-soy',
    pagina: 'quien-soy',
    titulo: 'Pablo de Barrio, artista plástico en Madrid · DEBARRIO',
    descripcion:
      'Quién está detrás de DEBARRIO y cómo trabaja: Pablo de Barrio pinta, graba y monta peces y medusas con acuarela, piedras y objetos encontrados.',
    imagen: 'web',
    datos: [{ '@type': 'ProfilePage', url: enlace('/quien-soy'), mainEntity: AUTOR }],
  },
  {
    ruta: '/obras',
    pagina: 'obras',
    titulo: 'Obra original: acuarelas, grabados y óleos · DEBARRIO',
    descripcion: `Todas las obras de Pablo de Barrio: acuarelas, acrílicos, óleos, grabados, dibujos, bajorrelieves y escultura. ${PRECIO_OBRA}, con envíos a toda España.`,
    imagen: 'web',
    datos: [],
  },
  {
    ruta: '/contacto',
    pagina: 'contacto',
    titulo: 'Contacto y encargos · DEBARRIO',
    descripcion:
      'Pregunta por una obra o encarga la tuya a Pablo de Barrio por WhatsApp, correo, teléfono o Instagram. Desde Madrid, con envíos a toda España.',
    imagen: 'web',
    datos: [],
  },
]

const TECNICAS: Ruta[] = TECNICAS_TEXTO.map((t) => ({
  ruta: rutaTecnica(t),
  pagina: 'obras',
  id: t.id,
  titulo: `${t.titulo} · DEBARRIO`,
  descripcion: t.descripcion,
  imagen: t.portada,
  datos: [migas(['Mis obras', '/obras'], [t.nombre, rutaTecnica(t)])],
}))

/** Todas las obras de la galería tienen ficha. Las fotos de encargos solo ilustran su apartado. */
const FICHAS: Ruta[] = OBRAS.flatMap((o) => {
  const t = tecnicaTexto(o.tecnica)
  if (!t) return []
  const ruta = rutaFicha(o.slug)
  return {
    ruta,
    pagina: 'obra',
    id: o.slug,
    titulo: `${descripcionImagen(o)} · DEBARRIO`,
    descripcion: descripcionObra(o),
    imagen: o.slug,
    incompleta: o.provisional,
    datos: [datosObra(o), migas(['Mis obras', '/obras'], [t.nombre, rutaTecnica(t)], [o.titulo, ruta])],
  }
})

export const RUTAS = [...PRINCIPALES, ...TECNICAS, ...FICHAS]
