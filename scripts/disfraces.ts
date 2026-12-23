/*
 * Pasa a acuarela los dibujos de marca/disfraces y los guarda en public/disfraces.
 * Se ejecuta con "pnpm disfraces" al cambiar o añadir uno. Las fechas están en src/componentes/disfraces.ts.
 */
import { mkdir, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const RAIZ = path.resolve(import.meta.dirname, '..')
const ORIGEN = path.join(RAIZ, 'marca', 'disfraces')
const SALIDA = path.join(RAIZ, 'public', 'disfraces')

// Borde irregular, pigmento a manchas y contorno más cargado, como el de la acuarela al secarse.
const ACUARELA = `<filter id="acuarela" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="ruido"/>
  <feDisplacementMap in="SourceGraphic" in2="ruido" scale="13" xChannelSelector="R" yChannelSelector="G" result="forma"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="5" seed="3" result="aguas"/>
  <feColorMatrix in="aguas" type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .93  2 0 0 0 -0.95" result="claros"/>
  <feComposite in="claros" in2="forma" operator="in" result="lavado"/>
  <feColorMatrix in="aguas" type="matrix" values="0 0 0 0 .16  0 0 0 0 .05  0 0 0 0 .22  0 1.5 0 0 -0.72" result="oscuros"/>
  <feComposite in="oscuros" in2="forma" operator="in" result="cargado"/>
  <feGaussianBlur in="forma" stdDeviation="3.2" result="blando"/>
  <feColorMatrix in="blando" type="matrix" values="0 0 0 0 .2  0 0 0 0 .04  0 0 0 0 .2  0 0 0 -1.5 1.3" result="fuera"/>
  <feComposite in="fuera" in2="forma" operator="in" result="borde"/>
  <feMerge><feMergeNode in="forma"/><feMergeNode in="lavado"/><feMergeNode in="cargado"/><feMergeNode in="borde"/></feMerge>
</filter>`

await mkdir(SALIDA, { recursive: true })
for (const archivo of await readdir(ORIGEN)) {
  const svg = (await readFile(path.join(ORIGEN, archivo), 'utf8'))
    .replace(/<svg[^>]*>/, (m) => `${m}${ACUARELA}<g filter="url(#acuarela)">`)
    .replace('</svg>', '</g></svg>')
  const salida = path.join(SALIDA, archivo.replace('.svg', '.webp'))
  const { width, height, size } = await sharp(Buffer.from(svg), { density: 72 })
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(salida)
  console.log(`${path.basename(salida)}: ${width}×${height}, ${Math.round(size / 1024)} KB`)
}
