/**
 * Bloquea la publicación si se cuela una imagen sin marca de agua.
 *   pnpm obras:comprobar
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const RAIZ = path.resolve(import.meta.dirname, '..')
const SALIDA = path.join(RAIZ, 'public', 'obras')
const fallos: string[] = []

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8' }).split('\0').filter(Boolean)

for (const archivo of git('ls-files', '-z', '--', 'originales', 'referencias', 'sin-usar')) {
  fallos.push(`${archivo}: no debe estar en git`)
}

const manifiesto = JSON.parse(await readFile(path.join(RAIZ, 'src/datos/obras.generado.json'), 'utf8')) as Record<
  string,
  { archivos: Record<string, string> }
>
const esperados = new Map(Object.values(manifiesto).flatMap((o) => Object.entries(o.archivos)))
const presentes = new Set(await readdir(SALIDA))

for (const nombre of presentes) {
  const bytes = await readFile(path.join(SALIDA, nombre))
  const huella = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
  if (esperados.get(nombre) !== huella) {
    fallos.push(`public/obras/${nombre}: no la ha generado "pnpm obras", puede no llevar marca`)
    continue
  }
  const { exif, xmp, iptc } = await sharp(bytes).metadata()
  if (exif || xmp || iptc) fallos.push(`public/obras/${nombre}: conserva metadatos`)
}
for (const nombre of esperados.keys()) {
  if (!presentes.has(nombre)) fallos.push(`public/obras/${nombre}: falta; ejecuta "pnpm obras"`)
}

if (fallos.length) {
  console.error(`No se puede publicar:\n- ${fallos.join('\n- ')}`)
  process.exit(1)
}
console.log(`${presentes.size} imágenes comprobadas: todas llevan marca y ningún original está en git.`)
