/**
 * Prepara las obras para la web.
 *
 *   pnpm obras            procesa solo lo nuevo o lo que haya cambiado
 *   pnpm obras --todo     vuelve a generar todas las imágenes
 *   pnpm obras --limpiar  retira las obras (imágenes y ficha) cuyo original ya no está
 *
 * Lee originales/<técnica>/<nombre>.jpg y escribe, siempre sin metadatos:
 * - public/obras: la obra entera, con la firma repetida y el logo en una esquina
 * - public/recortes: miniaturas y fondos sin marca, según src/datos/recortes.ts
 * - public/compartir: la vista previa de WhatsApp y redes, con marca
 * Las fotos de originales/taller no son obras: solo se usan en recortes.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp, { type Sharp } from 'sharp'
import { DESTACADAS } from '../src/datos/contenido.ts'
import { ENCUADRES, FORMAS, idRecorte, RECORTES } from '../src/datos/recortes.ts'

const RAIZ = path.resolve(import.meta.dirname, '..')
const ORIGINALES = path.join(RAIZ, 'originales')
const SALIDA = path.join(RAIZ, 'public', 'obras')
const SALIDA_RECORTES = path.join(RAIZ, 'public', 'recortes')
const SALIDA_COMPARTIR = path.join(RAIZ, 'public', 'compartir')
const FICHAS = path.join(RAIZ, 'src', 'datos', 'obras.json')
const MANIFIESTO = path.join(RAIZ, 'src', 'datos', 'obras.generado.json')

const MANIFIESTO_RECORTES = path.join(RAIZ, 'src', 'datos', 'recortes.generado.json')
const MANIFIESTO_COMPARTIR = path.join(RAIZ, 'src', 'datos', 'compartir.generado.json')

/** Ajustes de la marca. Cambiar cualquiera de ellos regenera todas las obras. */
const MARCA = {
  version: 2,
  anchoMaximo: 1600,
  anchos: [480, 960, 1600],
  /** Fuerza de la trama repetida, de 0 (invisible) a 1 (opaca). */
  trama: 0.08,
  /** Ancho de cada firma de la trama respecto al lado corto de la imagen. */
  tamanoTrama: 0.42,
  /** Hueco entre firmas, en alto de firma. */
  separacion: 3,
  angulo: -24,
  /** Fuerza y ancho del logo de la esquina. */
  logo: 0.5,
  tamanoLogo: 0.16,
}

interface Ficha {
  slug: string
  titulo: string
  tecnica: string
  medidas: string | null
  precio: number | null
  disponible: boolean
  provisional?: boolean
}

interface Generada {
  ancho: number
  alto: number
  color: string
  anchos: number[]
  huella: string
  archivos: Record<string, string>
}

const sha = (datos: Buffer | string) => createHash('sha256').update(datos).digest('hex').slice(0, 16)

const leerJson = async <T>(archivo: string, vacio: T): Promise<T> =>
  existsSync(archivo) ? (JSON.parse(await readFile(archivo, 'utf8')) as T) : vacio

const titular = (slug: string) => {
  const texto = slug.replaceAll('-', ' ')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/** Devuelve la cobertura (0-255) de la trama y del logo para una imagen de ese tamaño. */
async function mascaras(ancho: number, alto: number, semilla: string) {
  const svg = await readFile(path.join(RAIZ, 'marca', 'firma.svg'), 'utf8')
  const [, vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/)!.map(Number)
  const trazo = svg.match(/ d="([^"]+)"/)![1]
  const corto = Math.min(ancho, alto)

  const firma = Math.max(120, corto * MARCA.tamanoTrama)
  const escala = firma / vw
  const pasoX = firma * 1.18
  const pasoY = vh * escala * MARCA.separacion
  // Cada obra desplaza la trama: así no se puede restar comparando varias.
  const azar = parseInt(sha(semilla).slice(0, 6), 16) / 0xffffff
  const marco = (contenido: string) =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><rect width="100%" height="100%" fill="#000"/>${contenido}</svg>`,
    )

  const trama = marco(
    `<defs><pattern id="t" width="${pasoX}" height="${pasoY * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(${MARCA.angulo}) translate(${azar * pasoX} ${azar * pasoY})">
      <path transform="scale(${escala})" fill="#fff" fill-rule="evenodd" d="${trazo}"/>
      <path transform="translate(${-pasoX / 2} ${pasoY}) scale(${escala})" fill="#fff" fill-rule="evenodd" d="${trazo}"/>
      <path transform="translate(${pasoX / 2} ${pasoY}) scale(${escala})" fill="#fff" fill-rule="evenodd" d="${trazo}"/>
    </pattern></defs><rect width="100%" height="100%" fill="url(#t)"/>`,
  )

  const anchoLogo = Math.max(110, Math.sqrt(ancho * alto) * MARCA.tamanoLogo)
  const e = anchoLogo / vw
  const margen = corto * 0.035
  const logo = marco(
    `<path transform="translate(${ancho - anchoLogo - margen} ${alto - vh * e - margen}) scale(${e})" fill="#fff" fill-rule="evenodd" d="${trazo}"/>`,
  )

  const gris = (b: Buffer) => sharp(b).removeAlpha().greyscale().toColourspace('b-w').raw().toBuffer()
  return Promise.all([gris(trama), gris(logo)])
}

/** Aplica la marca: oscurece donde la obra es clara y aclara donde es oscura. */
async function marcar(original: Buffer, slug: string) {
  const { data, info } = await sharp(original)
    .rotate()
    .toColourspace('srgb')
    .flatten({ background: '#fff' })
    .resize({ width: MARCA.anchoMaximo, height: MARCA.anchoMaximo, fit: 'inside', withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  const crudo = { raw: { width, height, channels } }
  const [luz, [trama, logo]] = await Promise.all([
    sharp(data, crudo)
      .greyscale()
      .toColourspace('b-w')
      .blur(Math.max(6, width / 60))
      .raw()
      .toBuffer(),
    mascaras(width, height, slug),
  ])

  // El logo va en un solo color: el que más contraste con el fondo de su esquina.
  let suma = 0
  let peso = 0
  for (let i = 0; i < logo.length; i++) {
    suma += luz[i] * logo[i]
    peso += logo[i]
  }
  const tintaLogo = suma / peso > 118 ? 18 : 255

  for (let i = 0; i < width * height; i++) {
    const t = (trama[i] / 255) * MARCA.trama
    const l = (logo[i] / 255) * MARCA.logo
    const fuerza = Math.max(t, l)
    if (fuerza < 0.004) continue
    const tinta = l > t ? tintaLogo : luz[i] > 118 ? 18 : 255
    for (let c = 0; c < 3; c++) {
      const p = i * channels + c
      data[p] = Math.round(data[p] * (1 - fuerza) + tinta * fuerza)
    }
  }
  return { data, crudo, width, height }
}

/** Escribe la imagen en cada ancho, en avif y webp. */
async function exportar(imagen: Sharp, carpeta: string, nombre: string, anchos: number[]) {
  const archivos: Record<string, string> = {}
  for (const ancho of anchos) {
    const base = imagen.clone().resize({ width: ancho })
    const [avif, webp] = await Promise.all([
      base.clone().avif({ quality: 58, effort: 4 }).toBuffer(),
      base.clone().webp({ quality: 80, effort: 4 }).toBuffer(),
    ])
    for (const [ext, bytes] of [
      ['avif', avif],
      ['webp', webp],
    ] as const) {
      const archivo = `${nombre}-${ancho}.${ext}`
      await writeFile(path.join(carpeta, archivo), bytes)
      archivos[archivo] = sha(bytes)
    }
  }
  return archivos
}

const colorMedio = async (imagen: Sharp) => {
  const { dominant: d } = await sharp(await imagen.clone().resize(64).png().toBuffer()).stats()
  return `#${[d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

async function procesar(archivo: string, slug: string, huella: string): Promise<Generada> {
  const { data, crudo, width, height } = await marcar(await readFile(archivo), slug)
  const imagen = sharp(data, crudo)
  const anchos = [...new Set(MARCA.anchos.map((a) => Math.min(a, width)))]
  const archivos = await exportar(imagen, SALIDA, slug, anchos)
  return { ancho: width, alto: height, color: await colorMedio(imagen), anchos, huella, archivos }
}

/** Recorta la foto con la proporción de su forma, sin marca. */
async function recortar(archivo: string, id: string, forma: keyof typeof FORMAS, huella: string): Promise<Generada> {
  const { proporcion, anchos: pedidos } = FORMAS[forma]
  const [x, y, zoom = 1] = ENCUADRES[id] ?? [0.5, 0.5]
  const { data, info } = await sharp(archivo)
    .rotate()
    .toColourspace('srgb')
    .flatten({ background: '#fff' })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const width = Math.floor(Math.min(info.width, info.height * proporcion) / zoom)
  const height = Math.floor(width / proporcion)
  const imagen = sharp(data, { raw: info }).extract({
    left: Math.round((info.width - width) * x),
    top: Math.round((info.height - height) * y),
    width,
    height,
  })
  const anchos = [...new Set(pedidos.map((a) => Math.min(a, width)))]
  const archivos = await exportar(imagen, SALIDA_RECORTES, id, anchos)
  const ancho = Math.max(...anchos)
  return { ancho, alto: Math.round(ancho / proporcion), color: await colorMedio(imagen), anchos, huella, archivos }
}

/** Crea los recortes que piden los textos de la web y borra los que ya no se usan. */
async function prepararRecortes(fotos: Map<string, string>, todo: boolean) {
  await mkdir(SALIDA_RECORTES, { recursive: true })
  const antes = await leerJson<Record<string, Generada>>(MANIFIESTO_RECORTES, {})
  const ahora: Record<string, Generada> = {}
  let hechos = 0
  await Promise.all(
    RECORTES.map(async ({ foto, forma }) => {
      const id = idRecorte(foto, forma)
      const archivo = fotos.get(foto)
      if (!archivo) throw new Error(`No hay foto original para el recorte "${id}"`)
      const huella = sha(sha(await readFile(archivo)) + JSON.stringify([FORMAS[forma], ENCUADRES[id]]))
      const previo = antes[id]
      const completo = previo && Object.keys(previo.archivos).every((a) => existsSync(path.join(SALIDA_RECORTES, a)))
      if (!todo && completo && previo.huella === huella) {
        ahora[id] = previo
        return
      }
      ahora[id] = await recortar(archivo, id, forma, huella)
      hechos++
    }),
  )
  const vigentes = new Set(Object.values(ahora).flatMap((r) => Object.keys(r.archivos)))
  for (const viejo of Object.values(antes).flatMap((r) => Object.keys(r.archivos))) {
    if (!vigentes.has(viejo)) await rm(path.join(SALIDA_RECORTES, viejo), { force: true })
  }
  await writeFile(MANIFIESTO_RECORTES, `${JSON.stringify(ordenar(ahora), null, 2)}\n`)
  console.log(`${hechos} recortes generados, ${RECORTES.length - hechos} sin cambios.`)
}

const COMPARTIR = { version: 1, width: 1200, height: 630, fondo: '#d9dedc' }

/** Vista previa de cada obra, a partir de la imagen ya marcada, y una para el resto de páginas. */
async function prepararVistasPrevias(obras: Record<string, Generada>) {
  await mkdir(SALIDA_COMPARTIR, { recursive: true })
  const { width, height, fondo } = COMPARTIR
  const antes = await leerJson<Record<string, { huella: string; archivos: Record<string, string> }>>(
    MANIFIESTO_COMPARTIR,
    {},
  )
  const ahora: typeof antes = {}
  const guardar = async (id: string, fuentes: string[], pintar: (b: Buffer[]) => Promise<Sharp>) => {
    const bytes = await Promise.all(fuentes.map((f) => readFile(f)))
    const huella = sha(JSON.stringify(COMPARTIR) + bytes.map(sha).join())
    const archivo = `${id}.jpg`
    if (antes[id]?.huella === huella && existsSync(path.join(SALIDA_COMPARTIR, archivo))) {
      ahora[id] = antes[id]
      return
    }
    const jpg = await (await pintar(bytes)).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
    await writeFile(path.join(SALIDA_COMPARTIR, archivo), jpg)
    ahora[id] = { huella, archivos: { [archivo]: sha(jpg) } }
  }
  await Promise.all([
    ...Object.entries(obras).map(([slug, o]) =>
      guardar(slug, [path.join(SALIDA, `${slug}-${o.anchos.at(-1)}.webp`)], async ([b]) =>
        sharp(b).resize({ width, height, fit: 'contain', background: fondo }),
      ),
    ),
    guardar(
      'web',
      DESTACADAS.map((d) => path.join(SALIDA_RECORTES, `${d}-tarjeta-480.webp`)),
      async (tres) =>
        sharp({ create: { width, height, channels: 3, background: fondo } }).composite(
          await Promise.all(
            tres.map(async (b, i) => ({
              input: await sharp(b)
                .resize({ width: width / 3, height, fit: 'cover' })
                .toBuffer(),
              left: (i * width) / 3,
              top: 0,
            })),
          ),
        ),
    ),
  ])
  for (const id of Object.keys(antes)) {
    if (!ahora[id]) await rm(path.join(SALIDA_COMPARTIR, `${id}.jpg`), { force: true })
  }
  await writeFile(MANIFIESTO_COMPARTIR, `${JSON.stringify(ordenar(ahora), null, 2)}\n`)
}

const ordenar = <T>(o: Record<string, T>) =>
  Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))

async function principal() {
  const todo = process.argv.includes('--todo')
  const limpiar = process.argv.includes('--limpiar')
  if (!existsSync(ORIGINALES)) {
    throw new Error('No existe la carpeta originales/. Crea originales/<técnica>/ y deja dentro las fotos.')
  }
  await mkdir(SALIDA, { recursive: true })

  const fichas = await leerJson<Ficha[]>(FICHAS, [])
  const manifiesto = await leerJson<Record<string, Generada>>(MANIFIESTO, {})
  const ajustes = JSON.stringify(MARCA) + sha(await readFile(path.join(RAIZ, 'marca', 'firma.svg')))

  const fotos = (await readdir(ORIGINALES, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.(jpe?g|png|webp|tiff?|avif)$/i.test(e.name))
    .map((e) => ({
      archivo: path.join(e.parentPath, e.name),
      tecnica: path.basename(e.parentPath),
      slug: path
        .parse(e.name)
        .name.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    }))

  const entradas = fotos.filter((f) => f.tecnica !== 'taller')

  const vistos = new Map<string, string>()
  for (const { slug, archivo } of fotos) {
    if (vistos.has(slug)) throw new Error(`Dos fotos con el mismo nombre: ${vistos.get(slug)} y ${archivo}`)
    vistos.set(slug, archivo)
  }

  const nuevas: string[] = []
  let hechas = 0
  const cola = [...entradas]
  const trabajador = async () => {
    for (let e = cola.shift(); e; e = cola.shift()) {
      if (!fichas.some((f) => f.slug === e.slug)) {
        fichas.push({
          slug: e.slug,
          titulo: titular(e.slug),
          tecnica: e.tecnica,
          medidas: null,
          precio: null,
          disponible: true,
          provisional: true,
        })
        nuevas.push(e.slug)
      }
      const huella = sha(sha(await readFile(e.archivo)) + ajustes)
      const previa = manifiesto[e.slug]
      const completa = previa && Object.keys(previa.archivos).every((a) => existsSync(path.join(SALIDA, a)))
      if (!todo && completa && previa.huella === huella) continue
      for (const viejo of Object.keys(previa?.archivos ?? {})) await rm(path.join(SALIDA, viejo), { force: true })
      manifiesto[e.slug] = await procesar(e.archivo, e.slug, huella)
      hechas++
    }
  }
  await Promise.all(Array.from({ length: Math.max(2, Math.floor(availableParallelism() / 3)) }, trabajador))

  const sinOriginal = Object.keys(manifiesto).filter((s) => !vistos.has(s))
  if (limpiar) {
    for (const s of sinOriginal) {
      for (const a of Object.keys(manifiesto[s].archivos)) await rm(path.join(SALIDA, a), { force: true })
      delete manifiesto[s]
    }
    const conFoto = fichas.filter((f) => vistos.has(f.slug))
    fichas.splice(0, fichas.length, ...conFoto)
  }

  await writeFile(FICHAS, `${JSON.stringify(fichas, null, 2)}\n`)
  await writeFile(MANIFIESTO, `${JSON.stringify(ordenar(manifiesto), null, 2)}\n`)

  console.log(`${hechas} obras generadas, ${entradas.length - hechas} sin cambios.`)
  await prepararRecortes(vistos, todo)
  await prepararVistasPrevias(manifiesto)
  if (nuevas.length) console.log(`Fichas nuevas por completar en src/datos/obras.json: ${nuevas.join(', ')}`)
  if (sinOriginal.length) {
    console.log(
      limpiar
        ? `Retiradas de la web: ${sinOriginal.join(', ')}`
        : `Sin foto original (siguen publicadas; usa --limpiar para retirarlas): ${sinOriginal.join(', ')}`,
    )
  }
}

await principal()
