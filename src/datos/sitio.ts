/** Dirección pública. Al estrenar dominio, basta con cambiarla aquí. */
export const SITIO = 'https://debarrio.pages.dev/'

/**
 * Si la web puede salir en Google y otros buscadores. Con `false` se oculta entera.
 * Las obras con "provisional": true siguen fuera hasta que se complete su ficha.
 */
export const EN_BUSCADORES: boolean = true

/** Enlace completo a partir de una ruta de la web. */
export const enlace = (ruta: string) => new URL(ruta, SITIO).href

export const rutaFicha = (slug: string) => `/obra/${slug}/`
export const enlaceFicha = (slug: string) => enlace(rutaFicha(slug))
