import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

const PLANTILLA = '<head><!--cabeza--></head><body><!--contenido--></body>'

/** Carga la web como si `EN_BUSCADORES` valiera lo que se pide y con un cambio en la ficha de una obra. */
async function web(enBuscadores: boolean, ficha: object = {}) {
  vi.resetModules()
  vi.doMock('./datos/sitio.ts', async (real) => ({ ...(await real<object>()), EN_BUSCADORES: enBuscadores }))
  vi.doMock('./datos/obras.json', async (real) => {
    const { default: fichas } = await real<{ default: { slug: string }[] }>()
    return { default: fichas.map((f) => (f.slug === 'pez-de-nacar' ? { ...f, ...ficha } : f)) }
  })
  const { RUTAS, escribir, mapa } = await import('./servidor.tsx')
  const pagina = async (ruta: string) => {
    const html = await escribir(PLANTILLA, RUTAS.find((r) => r.ruta === ruta)!)
    return new DOMParser().parseFromString(html, 'text/html')
  }
  return { RUTAS, pagina, mapa: mapa() }
}

const robots = (d: Document) => d.querySelector('meta[name="robots"]')?.getAttribute('content')
const datos = (d: Document) =>
  JSON.parse(d.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}')['@graph']

afterEach(() => {
  vi.doUnmock('./datos/sitio.ts')
  vi.doUnmock('./datos/obras.json')
})

describe('lo que leen los buscadores', () => {
  it('cada página tiene dirección, título y descripción propios, y su vista previa', async () => {
    const { RUTAS } = await web(false)
    for (const campo of ['ruta', 'titulo', 'descripcion'] as const)
      expect(new Set(RUTAS.map((r) => r[campo])).size, campo).toBe(RUTAS.length)
    for (const r of RUTAS) {
      expect(r.titulo.length, r.titulo).toBeLessThanOrEqual(75)
      expect(r.descripcion.length, r.descripcion).toBeGreaterThan(70)
      expect(r.descripcion.length, r.descripcion).toBeLessThanOrEqual(170)
      expect(existsSync(`public/compartir/${r.imagen}.jpg`), r.imagen).toBe(true)
    }
  })

  it('escribe el contenido en el HTML, sin esperar a JavaScript', async () => {
    const { pagina } = await web(false)
    const d = await pagina('/obra/pez-de-nacar/')
    expect(d.title).toBe('Pez de nácar, acuarela de Pablo de Barrio · DEBARRIO')
    expect(d.querySelector('h1')?.textContent).toBe('Pez de nácar')
    expect(d.querySelector('main img')?.getAttribute('alt')).toBe('Pez de nácar, acuarela de Pablo de Barrio')
    expect(d.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/^https:.*\/obra\/pez-de-nacar\/$/)
  })

  it('oculta toda la web hasta que se lance', async () => {
    const { pagina } = await web(false, { provisional: false })
    for (const ruta of ['/', '/obras/acuarelas/', '/obra/pez-de-nacar/'])
      expect(robots(await pagina(ruta))).toBe('noindex')
  })

  it('al lanzarla, enseña las páginas y solo las obras completas', async () => {
    const { pagina, mapa } = await web(true, { provisional: false })
    for (const ruta of ['/', '/obras/acuarelas/', '/obra/pez-de-nacar/']) {
      expect(robots(await pagina(ruta)), ruta).not.toContain('noindex')
      expect(mapa).toContain(`${ruta}</loc>`)
    }
    expect(robots(await pagina('/obra/pargo/'))).toBe('noindex')
    expect(mapa).not.toContain('/obra/pargo/')
  })

  it('no inventa un precio, y lo da cuando la obra lo tiene', async () => {
    const sin = datos(await (await web(false)).pagina('/obra/pez-de-nacar/'))[0]
    expect(sin['@type']).toBe('VisualArtwork')
    expect(sin.offers).toBeUndefined()
    const con = datos(await (await web(false, { precio: 90, disponible: false })).pagina('/obra/pez-de-nacar/'))[0]
    expect(con['@type']).toContain('Product')
    expect(con.offers).toMatchObject({ price: 90, priceCurrency: 'EUR', availability: 'https://schema.org/SoldOut' })
  })
})
