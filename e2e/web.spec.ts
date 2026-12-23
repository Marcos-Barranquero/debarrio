import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { SITIO } from '../src/datos/sitio.ts'

const PAGINAS = [
  { ruta: './', nombre: 'Inicio', titulo: 'DEBARRIO' },
  { ruta: './quien-soy', nombre: 'Quién soy', titulo: 'Quién soy' },
  { ruta: './obras', nombre: 'Mis obras', titulo: 'Mis obras' },
  { ruta: './contacto', nombre: 'Contacto', titulo: 'Contacto' },
]

/** El menú está arriba en ordenador y en un lateral en tablet y móvil. */
async function menu(page: Page, proyecto: string) {
  if (proyecto === 'ordenador') return page.getByRole('navigation', { name: 'Principal' })
  await page.getByRole('button', { name: 'Abrir el menú' }).click()
  return page.getByRole('dialog', { name: 'Menú' })
}

const TECNICA = { ruta: './obras/acuarelas/', nombre: 'Página de una técnica', titulo: 'Acuarelas' }
const FICHA = { ruta: './obra/pez-de-nacar/', nombre: 'Ficha de una obra', titulo: 'Pez de nácar' }

for (const { ruta, nombre, titulo } of [...PAGINAS, TECNICA, FICHA]) {
  test(`${nombre}: carga sin errores, no desborda y es accesible`, async ({ page }) => {
    const errores: string[] = []
    page.on('pageerror', (e) => errores.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
    page.on('response', (r) => r.status() >= 400 && errores.push(`${r.status()} ${r.url()}`))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(ruta)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo)
    const ancho = page.viewportSize()?.width ?? 0
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(ancho)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
    expect(errores).toEqual([])
  })
}

test('el menú lleva a cada página y marca la actual', async ({ page }, { project }) => {
  await page.goto('./')
  for (const { nombre, titulo } of PAGINAS.slice(1)) {
    await (await menu(page, project.name)).getByRole('link', { name: nombre, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo)
    const enlace = (await menu(page, project.name)).getByRole('link', { name: nombre, exact: true })
    await expect(enlace).toHaveAttribute('aria-current', 'page')
    if (project.name !== 'ordenador') await page.keyboard.press('Escape')
  }
})

test('el submenú abre la página de cada técnica', async ({ page }, { project }) => {
  await page.goto('./')
  const nav = await menu(page, project.name)
  if (project.name === 'ordenador') await nav.getByRole('link', { name: 'Mis obras' }).hover()
  await nav.getByRole('link', { name: 'Grabados' }).click()
  await expect(page).toHaveURL(/\/obras\/grabados\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grabados')
})

test('el menú lateral se cierra con Escape y tocando fuera', async ({ page }, { project }) => {
  test.skip(project.name === 'ordenador', 'En ordenador no hay menú lateral')
  await page.goto('./')
  const lateral = await menu(page, project.name)
  await page.keyboard.press('Escape')
  await expect(lateral).toBeHidden()
  await menu(page, project.name)
  await expect(lateral).toBeVisible()
  await page.mouse.click(10, 400)
  await expect(lateral).toBeHidden()
})

test('una obra se amplía, se pasa a la siguiente y se puede pedir', async ({ page }) => {
  await page.goto('./obras/oleos/')
  await page.locator('main a[href^="/obra/"]').first().click()
  const pedir = page.getByRole('link', { name: 'Pedir esta obra' })
  await expect(pedir).toHaveAttribute('href', /wa\.me\/\d+\?text=/)
  const primera = await pedir.getAttribute('href')
  await page.keyboard.press('ArrowRight')
  await expect(pedir).not.toHaveAttribute('href', primera ?? '')
  await page.keyboard.press('Escape')
  await expect(pedir).toBeHidden()
})

test('los encargos se abren directamente desde otra página', async ({ page }) => {
  await page.goto('./contacto')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Retratos de mascotas' }).click()
  await expect(page.getByRole('heading', { name: 'Encargos', exact: true, level: 2 }).first()).toBeInViewport()
})

test('los retratos de mascotas tienen su círculo, su filtro y su encargo', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('main').getByRole('link', { name: 'Retratos de mascotas' }).click()
  await expect(page).toHaveURL(/\/obras\/retratos-de-mascotas\/$/)
  await expect(page.getByRole('heading', { name: 'De la tinta al color' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Encargar un retrato/ })).toHaveAttribute('href', /wa\.me/)
})

test('la marca de agua solo está en la galería', async ({ page }) => {
  for (const { ruta } of PAGINAS) {
    await page.goto(ruta)
    const conMarca = await page.locator('main img[src*="/obras/"]').count()
    expect(conMarca > 0, ruta).toBe(ruta.includes('obras'))
  }
})

test('las flechas del pase cambian la imagen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await expect(page.getByRole('heading', { name: 'Creaciones por encargo' })).toBeVisible()
  await page.getByRole('button', { name: 'Anterior' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('cada obra tiene su enlace, con vista previa y botón de pedir', async ({ page, request }) => {
  await page.goto(FICHA.ruta)
  const imagen = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(imagen).toMatch(/^https:.*\/compartir\/pez-de-nacar\.jpg$/)
  expect((await request.get('./compartir/pez-de-nacar.jpg')).ok()).toBe(true)
  const pedir = await page.getByRole('link', { name: 'Pedir esta obra' }).getAttribute('href')
  expect(decodeURIComponent(pedir ?? '')).toContain('/obra/pez-de-nacar/')
  // Los enlaces de una carpeta interior tienen que seguir llevando a la raíz.
  await page.getByRole('main').getByRole('listitem').getByRole('link').first().click()
  await expect(page).toHaveURL(/\/obra\/[a-z0-9-]+\/$/)
  await page.getByRole('main').getByRole('link', { name: 'Acuarelas' }).click()
  await expect(page).toHaveURL(/\/obras\/acuarelas\/$/)
})

test('«Saltar al contenido» no saca de la ficha', async ({ page }) => {
  await page.goto(FICHA.ruta)
  await page.getByRole('link', { name: 'Saltar al contenido' }).press('Enter')
  await expect(page).toHaveURL(/\/obra\/pez-de-nacar\/#contenido$/)
})

test('la medusa sale una sola vez y se puede tocar', async ({ page }, { project }) => {
  await page.goto('./')
  const medusa = page.locator('main canvas')
  await expect(medusa).toHaveCount(1)
  if (project.name === 'ordenador') await page.mouse.wheel(0, 1200)
  else await medusa.scrollIntoViewIfNeeded()
  await expect(medusa).toBeInViewport({ ratio: 0.8 })
  await medusa.dispatchEvent('click')
  await expect(page.locator('main i')).toHaveCount(1)
})

test('la firma del muro se lee entera en la foto de Pablo', async ({ page }, { project }) => {
  test.skip(project.name !== 'ordenador', 'Prueba varios anchos por su cuenta')
  for (const width of [390, 820, 1100, 1279, 1280, 1366, 1440, 1536, 1920]) {
    await page.setViewportSize({ width, height: 768 })
    await page.goto('./')
    const foto = page.getByRole('main').getByAltText(/firma DEBARRIO/)
    await foto.scrollIntoViewIfNeeded()
    const visto = await foto.evaluate((i: HTMLImageElement) => {
      const { width: w, height: h } = i.getBoundingClientRect()
      const [px, py] = getComputedStyle(i)
        .objectPosition.split(' ')
        .map((v) => Number.parseFloat(v) / 100)
      const lado = Math.max(w, h)
      const x = ((lado - w) * px) / lado
      const y = ((lado - h) * py) / lado
      return { izquierda: x, derecha: x + w / lado, arriba: y, abajo: y + h / lado }
    })
    // Dónde están la cabeza y la firma dentro de la foto, que es cuadrada.
    expect(visto.izquierda, `${width}px`).toBeLessThan(0.09)
    expect(visto.derecha, `${width}px`).toBeGreaterThan(0.96)
    expect(visto.arriba, `${width}px`).toBeLessThan(0.12)
    expect(visto.abajo, `${width}px`).toBeGreaterThan(0.54)
  }
})

test('sin JavaScript también se lee todo, y desde el inicio se llega a cada obra', async ({ request }, { project }) => {
  test.skip(project.name !== 'ordenador', 'El HTML es el mismo en todos')
  const vistas = new Map<string, string>()
  const pendientes = ['/']
  for (let ruta = pendientes.pop(); ruta; ruta = pendientes.pop()) {
    if (vistas.has(ruta)) continue
    const respuesta = await request.get(ruta)
    expect(respuesta.status(), ruta).toBe(200)
    const html = await respuesta.text()
    vistas.set(ruta, html)
    expect(html, ruta).toContain(`<link rel="canonical" href="${new URL(ruta, SITIO)}" />`)
    expect(html.match(/<h1[ >]/g), ruta).toHaveLength(1)
    for (const [, destino] of html.matchAll(/<a [^>]*href="(\/[^"#]*)/g)) pendientes.push(destino)
  }
  const fichas = [...vistas.keys()].filter((r) => r.startsWith('/obra/'))
  expect(fichas.length).toBeGreaterThan(100)
  const mapa = await (await request.get('/sitemap.xml')).text()
  for (const [, url] of mapa.matchAll(/<loc>(.*?)<\/loc>/g)) expect([...vistas.keys()]).toContain(new URL(url).pathname)
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${SITIO}sitemap.xml`)
  // Las imágenes que nombra el HTML tienen que existir en la compilación del navegador.
  const recursos = new Set([...vistas.values()].flatMap((h) => h.match(/\/assets\/[\w.-]+/g) ?? []))
  for (const r of recursos) expect((await request.get(r)).ok(), r).toBe(true)
})

test('una dirección que no existe da error', async ({ request }) => {
  expect((await request.get('/obra/no-existe/')).status()).toBe(404)
})

test('los enlaces antiguos a una técnica llevan a su página', async ({ page }) => {
  await page.goto('./obras?tecnica=grabado')
  await expect(page).toHaveURL(/\/obras\/grabados\/$/)
})

test('una obra de la galería se puede abrir en otra pestaña', async ({ page, context }, { project }) => {
  test.skip(project.name !== 'ordenador', 'Necesita teclado')
  await page.goto('./obras')
  const nueva = context.waitForEvent('page')
  await page
    .locator('main a[href^="/obra/"]')
    .first()
    .click({ modifiers: ['ControlOrMeta'] })
  await expect(await nueva).toHaveURL(/\/obra\/[a-z0-9-]+\/$/)
  await expect(page).toHaveURL(/\/obras$/)
})
