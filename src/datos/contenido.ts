import type { Tecnica } from './obras.ts'

/*
 * Textos de la web. Los nombres de técnicas y encargos, los precios y el lema
 * salen del catálogo en PDF y de Instagram.
 * El resto lo han revisado Pablo y Sara.
 */
export const MARCA = {
  nombre: 'DEBARRIO',
  proyecto: 'El proyecto artístico de Pablo de Barrio',
  lema: 'Arte original con carácter, para llenar de arte tu vida.',
  disciplinas: 'Pintura, grabado, escultura y upcycling',
  oferta: 'Piezas únicas y creaciones por encargo. Madrid, con envíos a toda España.',
}

export const BIOGRAFIA = [
  'Soy Pablo de Barrio, artista plástico, y trabajo en Madrid. DEBARRIO es mi proyecto: un terreno para la experimentación creativa, que entiendo como canal emocional y como forma de vida.',
  'Empecé dibujando lo que tenía delante: una vasija, una mano, las botellas de un bodegón. Del carboncillo pasé al óleo, y del óleo al grabado, que me enseñó a pensar del revés y a aceptar que la plancha también decide. Desde entonces cambio de técnica cuando la idea me lo pide.',
  'Me conmueve lo que otros dejan atrás. Una piedra con un agujero ya es un ojo. Un vidrio gastado por el mar, una cola. De ahí salen mis peces y mis medusas: acuarela y objetos encontrados que empiezan otra vida. Eso es para mí el upcycling.',
  'Paso muchas horas lejos de la pantalla, entre papel, tinta y barro. Busco piezas que pesen, que tengan huella y que no se repitan. Mi obra quiere reconectar con lo analógico y terminar en tu casa, cerca de ti.',
]

export interface TecnicaTexto {
  id: Tecnica
  /** Su página: /obras/<slug>/ */
  slug: string
  nombre: string
  /** Cómo se llama una sola obra: «acuarela de Pablo de Barrio». */
  pieza: string
  texto: string
  portada: string
  /** Lo que enseña Google. */
  titulo: string
  descripcion: string
  /** Bloques que se añaden debajo de la galería. */
  proceso?: 'peces' | 'mascotas'
  encargo?: string
}

export const TECNICAS_TEXTO: TecnicaTexto[] = [
  {
    id: 'acuarela',
    slug: 'acuarelas',
    nombre: 'Acuarelas',
    pieza: 'acuarela',
    texto: 'Peces, medusas y paisajes. Muchas llevan piedras, conchas o vidrio de mar.',
    portada: 'pez-caracola',
    titulo: 'Acuarelas originales de peces, medusas y paisajes',
    descripcion:
      'Acuarelas originales de Pablo de Barrio: peces, medusas y paisajes, muchas con piedras, conchas o vidrio de mar. Desde 30 €, con envíos a toda España.',
    proceso: 'peces',
  },
  {
    id: 'acrilico',
    slug: 'acrilicos',
    nombre: 'Acrílicos',
    pieza: 'acrílico',
    texto: 'Color, plantillas y capas sobre lienzo y papel.',
    portada: 'hoja-de-monstera',
    titulo: 'Cuadros acrílicos originales sobre lienzo y papel',
    descripcion:
      'Cuadros acrílicos originales de Pablo de Barrio: color, plantillas y capas sobre lienzo y papel. Desde 30 €, hechos en Madrid y con envíos a toda España.',
  },
  {
    id: 'oleo',
    slug: 'oleos',
    nombre: 'Óleos',
    pieza: 'óleo',
    texto: 'Paisajes, bodegones y estudios de los clásicos.',
    portada: 'sierra-granate',
    titulo: 'Óleos originales: paisajes y bodegones',
    descripcion:
      'Óleos originales de Pablo de Barrio: paisajes, bodegones y estudios de los clásicos. Desde 30 €, pintados en Madrid y con envíos a toda España.',
  },
  {
    id: 'grabado',
    slug: 'grabados',
    nombre: 'Grabados',
    pieza: 'grabado',
    texto: 'Obra original seriada: linóleo, litografía, serigrafía y otras técnicas de estampa.',
    portada: 'risa',
    titulo: 'Grabados originales: linóleo, litografía y serigrafía',
    descripcion:
      'Grabados originales de Pablo de Barrio en linóleo, litografía y serigrafía. Obra seriada desde 30 € y pequeños grabados por encargo para bodas.',
    encargo: 'bodas',
  },
  {
    id: 'dibujo',
    slug: 'dibujos',
    nombre: 'Dibujos',
    pieza: 'dibujo',
    texto: 'Lápiz, carboncillo, tinta china y color.',
    portada: 'pez-de-linea-azul',
    titulo: 'Dibujos originales a lápiz, carboncillo y tinta',
    descripcion:
      'Dibujos originales de Pablo de Barrio a lápiz, carboncillo, tinta china y color. Desde 30 €, hechos en Madrid y con envíos a toda España.',
  },
  {
    id: 'bajorrelieve',
    slug: 'bajorrelieves',
    nombre: 'Bajorrelieves',
    pieza: 'bajorrelieve',
    texto: 'Dibujos con volumen sobre azulejo y cerámica.',
    portada: 'pez-esmaltado',
    titulo: 'Bajorrelieves en azulejo y cerámica por encargo',
    descripcion:
      'Bajorrelieves de Pablo de Barrio sobre azulejo y cerámica, para el baño, la cocina o donde quieras. Elige el dibujo y encarga el tuyo desde 30 €.',
    encargo: 'bajorrelieves',
  },
  {
    id: 'escultura',
    slug: 'escultura-y-upcycling',
    nombre: 'Escultura y upcycling',
    pieza: 'escultura',
    texto: 'Madera, piedra, alambre y objetos que empiezan otra vida.',
    portada: 'estanque',
    titulo: 'Escultura y upcycling con objetos encontrados',
    descripcion:
      'Esculturas y piezas de upcycling de Pablo de Barrio: madera, piedra, alambre y objetos que empiezan otra vida. Hechas en Madrid, con envíos a toda España.',
  },
  {
    id: 'mascotas',
    slug: 'retratos-de-mascotas',
    nombre: 'Retratos de mascotas',
    pieza: 'retrato de mascota',
    texto: 'Tu perro, tu gato o quien te espere en casa, a partir de tus fotos.',
    portada: 'pareja-de-perros',
    titulo: 'Retratos de mascotas por encargo, a partir de fotos',
    descripcion:
      'Encarga el retrato de tu perro, tu gato o quien te espere en casa. Pablo de Barrio lo dibuja a mano a partir de tus fotos por 50 €, con envíos a toda España.',
    proceso: 'mascotas',
    encargo: 'mascotas',
  },
]

export const tecnicaTexto = (id: Tecnica) => TECNICAS_TEXTO.find((t) => t.id === id)
export const rutaTecnica = (t: TecnicaTexto) => `/obras/${t.slug}/`

/** Pase de la portada. `centro` es lo que queda a la vista en el móvil, donde la foto se estrecha. */
export const VISTAS: {
  foto: string
  centro?: string
  titulo: string
  texto: string
  boton: string
  href: string
}[] = [
  { foto: 'sierra-roja', titulo: MARCA.nombre, texto: MARCA.lema, boton: 'Ver mis obras', href: '/obras' },
  {
    foto: 'bocadillo',
    titulo: 'Creaciones por encargo',
    texto: 'Retratos de mascotas, grabados para bodas, bajorrelieves y fotograbados.',
    boton: 'Ver los encargos',
    href: '/#encargos',
  },
  {
    foto: 'pablo-con-los-peces',
    centro: '80%',
    titulo: 'Pablo de Barrio',
    texto: 'Artista plástico. Pintura, grabado, escultura y upcycling en Madrid.',
    boton: 'Quién soy',
    href: '/quien-soy',
  },
]

/** Obras que salen en el inicio. */
export const DESTACADAS = ['pez-de-nacar', 'medusa-rosa', 'pez-esmaltado']

/** Fondo del título de cada página. */
export const FONDOS = { 'quien-soy': 'horizonte-verde', obras: 'pez-de-linea-azul', contacto: 'pez-de-rio' }

export const TALLER = [
  { foto: 'pablo-con-los-peces', alt: 'Pablo, con el pelo rosa, inclinado sobre la mesa mientras monta cinco peces' },
  { foto: 'azulejos', alt: 'Dos manos dibujan con pasta blanca sobre un azulejo, en una mesa con té' },
]

/** Obras a medias, paso a paso. */
export const PROCESOS = {
  peces: {
    titulo: 'Cómo nace un pez',
    texto: 'Trabajo varios a la vez, y ninguno sale como el de al lado.',
    forma: 'tarjeta' as const,
    pasos: [
      {
        foto: 'peces-pintados',
        texto: 'Empiezo por la acuarela. Pinto solo el cuerpo y lo dejo secar.',
        alt: 'Siete cuerpos de pez en acuarela, sin cabeza ni cola, secándose sobre un tablero',
      },
      {
        foto: 'elegir-piedras',
        texto: 'Después rebusco entre piedras, conchas y vidrios.',
        alt: 'Una mano elige conchas de una bolsa, junto a las acuarelas',
      },
      {
        foto: 'peces-montados',
        texto: 'Pruebo piezas hasta que cada pez encuentra su cabeza y su cola.',
        alt: 'Los mismos peces, ya con piedras y conchas en la cabeza y la cola',
      },
    ],
  },
  mascotas: {
    titulo: 'De la tinta al color',
    texto: 'El mismo retrato, a medias y terminado.',
    forma: 'vertical' as const,
    pasos: [
      {
        foto: 'perros-a-tinta',
        texto: 'Primero, el pelo, trazo a trazo.',
        alt: 'Dos perros dibujados a tinta, sin color',
      },
      {
        foto: 'pareja-de-perros',
        texto: 'Luego, el color.',
        alt: 'El mismo retrato terminado, con los arneses azul y rojo',
      },
    ],
  },
}

export interface Encargo {
  id: string
  nombre: string
  texto: string
  precio: string
  foto: string
  boton: string
  mensaje: string
}

export const ENCARGOS: Encargo[] = [
  {
    id: 'mascotas',
    nombre: 'Retratos de mascotas',
    texto: 'Mándanos una o varias fotos de tu mascota y te haremos su retrato.',
    precio: '50 €',
    foto: 'perro-a-lapiz',
    boton: 'Encargar un retrato',
    mensaje: 'Hola, DEBARRIO. Quiero un retrato de mi mascota. Os mando fotos.',
  },
  {
    id: 'bodas',
    nombre: 'Pequeños grabados para bodas',
    texto: 'Cuéntanos tu idea y tendrás tu recuerdo especial.',
    precio: 'Desde 5 €',
    foto: 'abrazo',
    boton: 'Contar mi idea',
    mensaje: 'Hola, DEBARRIO. Quiero grabados para una boda. Mi idea es:',
  },
  {
    id: 'bajorrelieves',
    nombre: 'Bajorrelieves',
    texto: 'Elige el dibujo que te guste para decorar los azulejos del baño, de la cocina o del espacio que elijas.',
    precio: 'Desde 30 €',
    foto: 'coral',
    boton: 'Pedir un bajorrelieve',
    mensaje: 'Hola, DEBARRIO. Quiero un bajorrelieve para:',
  },
  {
    id: 'fotograbados',
    nombre: 'Fotograbados y transferencia en aluminio',
    texto: 'Envíanos la foto y realizaremos el trabajo.',
    precio: 'Precio según tamaño',
    foto: 'retratos-en-rojo',
    boton: 'Consultar el precio',
    mensaje: 'Hola, DEBARRIO. Quiero pasar una foto a fotograbado o aluminio. El tamaño sería:',
  },
]

export const PRECIO_OBRA = 'Desde 30 €'
