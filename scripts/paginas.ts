import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import { OBRAS, type Obra } from '../src/datos/obras.ts'
import { pedido } from '../src/datos/pedido.ts'
import { enlaceFicha, SITIO } from '../src/datos/sitio.ts'

const RAIZ = path.resolve(import.meta.dirname, '..')

/** Obras con ficha propia: todas las de la galería. */
export const CON_FICHA = OBRAS.filter((o) => o.tecnica !== 'encargo')

const escapar = (t: string) => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Etiquetas que leen WhatsApp, Instagram y compañía para la vista previa. Título y descripción, ya escapados. */
function vistaPrevia(titulo: string, descripcion: string, url: string, imagen: string) {
  const datos = {
    'og:type': 'website',
    'og:site_name': 'DEBARRIO',
    'og:locale': 'es_ES',
    'og:title': titulo,
    'og:description': descripcion,
    'og:url': url,
    'og:image': `${SITIO}compartir/${imagen}.jpg`,
    'og:image:width': '1200',
    'og:image:height': '630',
  }
  const etiquetas = Object.entries(datos).map(([p, c]) => `<meta property="${p}" content="${c}" />`)
  return `    ${[...etiquetas, '<meta name="twitter:card" content="summary_large_image" />'].join('\n    ')}\n  </head>`
}

export function ficha(plantilla: string, o: Obra) {
  const { tecnica, precio } = pedido(o)
  const titulo = escapar(`${o.titulo} · DEBARRIO`)
  const descripcion = escapar(`${tecnica}. ${precio}. Pieza original de Pablo de Barrio, con envíos a toda España.`)
  return plantilla
    .replace('%TITULO%', () => titulo)
    .replace('%DESCRIPCION%', () => descripcion)
    .replace('%SLUG%', o.slug)
    .replace('  </head>', () => vistaPrevia(titulo, descripcion, enlaceFicha(o.slug), o.slug))
}

/** Añade la vista previa a las páginas y crea una página por obra a partir de obra.html. */
export function paginas(): Plugin {
  let salida = ''
  return {
    name: 'paginas',
    configResolved(config) {
      salida = path.resolve(config.root, config.build.outDir)
    },
    transformIndexHtml(html, { path: ruta }) {
      if (ruta.endsWith('/obra.html')) return
      const titulo = html.match(/<title>(.*?)<\/title>/)?.[1] ?? 'DEBARRIO'
      const descripcion = html.match(/name="description"\s+content="([^"]*)"/)?.[1] ?? ''
      const url = SITIO + ruta.slice(1).replace(/(index)?\.html$/, '')
      return html.replace('  </head>', () => vistaPrevia(titulo, descripcion, url, 'web'))
    },
    configureServer(servidor) {
      servidor.middlewares.use(async (peticion, respuesta, seguir) => {
        const slug = peticion.url?.match(/^\/obra\/([a-z0-9-]+)\/(?:$|\?)/)?.[1]
        const o = CON_FICHA.find((x) => x.slug === slug)
        if (!o) return seguir()
        const html = ficha(await readFile(path.join(RAIZ, 'obra.html'), 'utf8'), o)
        respuesta.setHeader('Content-Type', 'text/html; charset=utf-8')
        respuesta.end(await servidor.transformIndexHtml('/obra.html', html))
      })
    },
    async writeBundle() {
      const plantilla = path.join(salida, 'obra.html')
      const html = await readFile(plantilla, 'utf8')
      await Promise.all(
        CON_FICHA.map(async (o) => {
          const carpeta = path.join(salida, 'obra', o.slug)
          await mkdir(carpeta, { recursive: true })
          await writeFile(path.join(carpeta, 'index.html'), ficha(html, o))
        }),
      )
      await rm(plantilla)
    },
  }
}
