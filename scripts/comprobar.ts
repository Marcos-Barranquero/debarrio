/**
 * Bloquea la publicación si se cuela una imagen que no haya creado "pnpm obras".
 *   pnpm obras:comprobar
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const RAIZ = path.resolve(import.meta.dirname, '..')
const fallos: string[] = []

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8' }).split('\0').filter(Boolean)

for (const archivo of git('ls-files', '-z', '--', 'originales', 'referencias', 'sin-usar')) {
  fallos.push(`${archivo}: no debe estar en git`)
}

type Manifiesto = Record<string, { archivos: Record<string, string> }>

/** Cada archivo de la carpeta tiene que ser, byte a byte, el que generó "pnpm obras". */
async function revisar(carpeta: string, manifiesto: string, anchoMaximo: number) {
  const datos = JSON.parse(await readFile(path.join(RAIZ, 'src/datos', manifiesto), 'utf8')) as Manifiesto
  const esperados = new Map(Object.values(datos).flatMap((o) => Object.entries(o.archivos)))
  const presentes = new Set(await readdir(path.join(RAIZ, 'public', carpeta)))
  for (const nombre of presentes) {
    const bytes = await readFile(path.join(RAIZ, 'public', carpeta, nombre))
    const huella = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    if (esperados.get(nombre) !== huella) {
      fallos.push(`public/${carpeta}/${nombre}: no la ha generado "pnpm obras"`)
      continue
    }
    const { exif, xmp, iptc, width } = await sharp(bytes).metadata()
    if (exif || xmp || iptc) fallos.push(`public/${carpeta}/${nombre}: conserva metadatos`)
    if (width > anchoMaximo) fallos.push(`public/${carpeta}/${nombre}: es demasiado grande`)
  }
  for (const nombre of esperados.keys()) {
    if (!presentes.has(nombre)) fallos.push(`public/${carpeta}/${nombre}: falta; ejecuta "pnpm obras"`)
  }
  return presentes.size
}

const obras = await revisar('obras', 'obras.generado.json', 1600)
const vistas = await revisar('compartir', 'compartir.generado.json', 1200)
const recortes = await revisar('recortes', 'recortes.generado.json', 1600)

if (fallos.length) {
  console.error(`No se puede publicar:\n- ${fallos.join('\n- ')}`)
  process.exit(1)
}
console.log(
  `${obras} imágenes de la galería con marca, ${vistas} vistas previas y ${recortes} recortes sin marca. Ningún original está en git.`,
)
