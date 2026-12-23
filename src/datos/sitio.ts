/** Dirección pública. Al estrenar dominio, basta con cambiarla aquí. */
export const SITIO = 'https://debarrio.pages.dev/'

/** Enlace dentro de la web, relativo a la raíz. */
export const rutaFicha = (slug: string) => `./obra/${slug}/`

/** Enlace completo, para compartir. */
export const enlaceFicha = (slug: string) => `${SITIO}obra/${slug}/`
