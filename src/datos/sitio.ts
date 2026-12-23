/** Dirección pública. Al estrenar dominio, cámbiala aquí y en public/404.html. */
export const SITIO = 'https://marcos-barranquero.github.io/debarrio/'

/** Enlace dentro de la web, relativo a la raíz. */
export const rutaFicha = (slug: string) => `./obra/${slug}/`

/** Enlace completo, para compartir. */
export const enlaceFicha = (slug: string) => `${SITIO}obra/${slug}/`
