import type { Tecnica } from './obras.ts'

/*
 * Textos de la web. Los nombres de técnicas y encargos, los precios y el lema
 * salen del catálogo en PDF y de Instagram.
 * La biografía es PROVISIONAL e inventada: la tienen que revisar Pablo y Sara.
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

export const TECNICAS_TEXTO: { id: Tecnica; nombre: string; texto: string; portada: string }[] = [
  {
    id: 'acuarela',
    nombre: 'Acuarelas',
    texto: 'Peces, medusas y paisajes. Muchas llevan piedras, conchas o vidrio de mar.',
    portada: 'pez-caracola',
  },
  {
    id: 'acrilico',
    nombre: 'Acrílicos',
    texto: 'Color, plantillas y capas sobre lienzo y papel.',
    portada: 'hoja-de-monstera',
  },
  { id: 'oleo', nombre: 'Óleos', texto: 'Paisajes, bodegones y estudios de los clásicos.', portada: 'sierra-granate' },
  {
    id: 'grabado',
    nombre: 'Grabados',
    texto: 'Obra original seriada: linóleo, litografía, serigrafía y otras técnicas de estampa.',
    portada: 'risa',
  },
  { id: 'dibujo', nombre: 'Dibujos', texto: 'Lápiz, carboncillo, tinta china y color.', portada: 'pez-de-linea-azul' },
  {
    id: 'bajorrelieve',
    nombre: 'Bajorrelieves',
    texto: 'Dibujos con volumen sobre azulejo y cerámica.',
    portada: 'pez-esmaltado',
  },
  {
    id: 'escultura',
    nombre: 'Escultura y upcycling',
    texto: 'Madera, piedra, alambre y objetos que empiezan otra vida.',
    portada: 'estanque',
  },
]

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
