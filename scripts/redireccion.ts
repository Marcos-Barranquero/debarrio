import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { SITIO } from '../src/datos/sitio.ts'

/*
 * Crea en dist-antigua una copia de cada página que solo lleva a la dirección actual.
 * GitHub Pages la sirve para que no se rompan los enlaces compartidos antes de la mudanza.
 */
const RAIZ = path.resolve(import.meta.dirname, '..')
const DIST = path.join(RAIZ, 'dist')
const SALIDA = path.join(RAIZ, 'dist-antigua')

const paginas = (await readdir(DIST, { recursive: true }))
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.html'))

for (const f of paginas) {
  const destino = SITIO + (f === '404.html' ? '' : f.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''))
  const cabeza = (await readFile(path.join(DIST, f), 'utf8'))
    .replace(/<body[\s\S]*$/, '')
    .replace(/\s*<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/\s*<(base|link)\b[^>]*>/g, '')
  const html = `${cabeza.replace(
    '</head>',
    () => `  <link rel="canonical" href="${destino}" />
    <script>location.replace('${destino}' + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0; url=${destino}" />
  </head>`,
  )}<body>
    <p>La web de DEBARRIO está ahora en <a href="${destino}">${destino}</a>.</p>
  </body>
</html>
`
  await mkdir(path.dirname(path.join(SALIDA, f)), { recursive: true })
  await writeFile(path.join(SALIDA, f), html)
}
console.log(`${paginas.length} páginas llevan a ${SITIO}`)
