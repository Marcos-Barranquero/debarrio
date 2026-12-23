import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { App } from './App.tsx'
import { RUTAS, type Ruta } from './datos/rutas.ts'
import { EN_BUSCADORES, enlace } from './datos/sitio.ts'

/*
 * Escribe el HTML completo de cada página, para que los buscadores lo lean sin ejecutar nada.
 * Lo usa scripts/paginas.ts al compilar y en `pnpm dev`. No llega al navegador.
 */
export { RUTAS }

const escapar = (t: string) => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const seIndexa = (r: Ruta) => EN_BUSCADORES && !r.incompleta

function cabeza(r: Ruta) {
  const meta = (atributo: 'name' | 'property', clave: string, contenido: string) =>
    `<meta ${atributo}="${clave}" content="${escapar(contenido)}" />`
  const url = enlace(r.ruta)
  return [
    `<title>${escapar(r.titulo)}</title>`,
    meta('name', 'description', r.descripcion),
    // Aun ocultas, se pueden recorrer: así Google llega a las que sí se ven.
    meta('name', 'robots', seIndexa(r) ? 'max-image-preview:large' : 'noindex'),
    `<link rel="canonical" href="${url}" />`,
    // Lo que leen WhatsApp, Instagram y compañía para la vista previa.
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'DEBARRIO'),
    meta('property', 'og:locale', 'es_ES'),
    meta('property', 'og:title', r.titulo),
    meta('property', 'og:description', r.descripcion),
    meta('property', 'og:url', url),
    meta('property', 'og:image', enlace(`/compartir/${r.imagen}.jpg`)),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    ...(r.datos.length > 0
      ? [
          `<script type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': r.datos,
          }).replaceAll('<', '\\u003c')}</script>`,
        ]
      : []),
  ].join('\n    ')
}

/** Rellena index.html, que es la plantilla de todas las páginas. */
export async function escribir(plantilla: string, r: Ruta) {
  const { prelude } = await prerender(
    <StrictMode>
      <App pagina={r.pagina} id={r.id} />
    </StrictMode>,
  )
  const contenido = await new Response(prelude).text()
  const raiz = `<div id="raiz" data-pagina="${r.pagina}"${r.id ? ` data-id="${r.id}"` : ''}>${contenido}</div>`
  // Con un dominio propio, Cloudflare ofusca los correos del HTML y React ya no lo reconoce. `email_off` lo evita.
  return plantilla
    .replace('<!--cabeza-->', () => cabeza(r))
    .replace('<!--contenido-->', () => `<!--email_off-->${raiz}<!--/email_off-->`)
}

/** Solo las páginas completas. Si EN_BUSCADORES es `false`, su `noindex` las mantiene ocultas. */
export const mapa = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${RUTAS.filter((r) => !r.incompleta)
  .map((r) => `  <url><loc>${enlace(r.ruta)}</loc></url>`)
  .join('\n')}
</urlset>
`

// No se bloquea nada aquí: si Google no puede entrar, tampoco ve el `noindex`.
export const robots = () => `User-agent: *
Allow: /

Sitemap: ${enlace('/sitemap.xml')}
`
