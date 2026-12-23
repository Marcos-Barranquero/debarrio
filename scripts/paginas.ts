import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Plugin } from 'vite'

const RAIZ = path.resolve(import.meta.dirname, '..')
const DIST = path.join(RAIZ, 'dist')
const PLANTILLA = 'index.html'
const SERVIDOR = 'src/servidor.tsx'
/** Compilación intermedia que sabe escribir las páginas. No se publica. */
const TEMPORAL = path.join(RAIZ, 'node_modules', '.paginas')

type Servidor = typeof import('../src/servidor.tsx')

/** /contacto → contacto.html, /obra/pargo/ → obra/pargo/index.html */
const archivo = (ruta: string) => (ruta.endsWith('/') ? `${ruta}index.html` : `${ruta}.html`).slice(1)

/** Escribe todas las páginas a partir de index.html, al compilar y en `pnpm dev`. */
export function paginas(): Plugin {
  return {
    name: 'paginas',
    config: () => ({
      environments: {
        ssr: {
          build: {
            outDir: TEMPORAL,
            emptyOutDir: true,
            copyPublicDir: false,
            rollupOptions: { input: SERVIDOR, output: { entryFileNames: 'servidor.js' } },
          },
        },
      },
      builder: {
        async buildApp(vite) {
          await Promise.all([vite.build(vite.environments.client), vite.build(vite.environments.ssr)])
          const modulo = pathToFileURL(path.join(TEMPORAL, 'servidor.js')).href
          const { RUTAS, escribir, mapa, robots }: Servidor = await import(modulo)
          const plantilla = await readFile(path.join(DIST, PLANTILLA), 'utf8')
          await Promise.all([
            ...RUTAS.map(async (r) => {
              const destino = path.join(DIST, archivo(r.ruta))
              await mkdir(path.dirname(destino), { recursive: true })
              await writeFile(destino, await escribir(plantilla, r))
            }),
            writeFile(path.join(DIST, 'sitemap.xml'), mapa()),
            writeFile(path.join(DIST, 'robots.txt'), robots()),
          ])
          console.log(`${RUTAS.length} páginas escritas`)
        },
      },
    }),
    configureServer(servidor) {
      servidor.middlewares.use(async (peticion, respuesta, seguir) => {
        const ruta = peticion.url?.split('?')[0] ?? ''
        if (path.extname(ruta) || ruta.startsWith('/@') || !peticion.headers.accept?.includes('text/html'))
          return seguir()
        try {
          const { RUTAS, escribir } = (await servidor.ssrLoadModule(SERVIDOR)) as Servidor
          const r = RUTAS.find((x) => x.ruta === ruta)
          if (!r) return seguir()
          const plantilla = await readFile(path.join(RAIZ, PLANTILLA), 'utf8')
          respuesta.setHeader('Content-Type', 'text/html; charset=utf-8')
          respuesta.end(await escribir(await servidor.transformIndexHtml(ruta, plantilla), r))
        } catch (e) {
          seguir(e)
        }
      })
    },
  }
}
