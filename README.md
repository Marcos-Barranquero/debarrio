# DEBARRIO

Web de Pablo de Barrio: obra original y encargos. Hecha con Vite, React y TypeScript.

**https://debarrio.pages.dev/**

## Ponerla en marcha

Necesitas [Node](https://nodejs.org) (la versión de `.node-version`) y [pnpm](https://pnpm.io).

```
pnpm install
pnpm dev
```

## Qué hay en cada sitio

| Carpeta                                                       | Contenido                                                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `index.html`, `quien-soy.html`, `obras.html`, `contacto.html` | Las cuatro páginas                                                                               |
| `src/paginas/`                                                | El contenido de cada página                                                                      |
| `src/componentes/`                                            | Cabecera, pie, pase de imágenes, visor…                                                          |
| `src/datos/`                                                  | Textos y precios (`contenido.ts`), contacto (`contacto.ts`) y fichas de las obras (`obras.json`) |
| `public/obras/`                                               | La galería: las obras enteras, con marca de agua. Las crea `pnpm obras`; no se tocan a mano      |
| `public/recortes/`                                            | Miniaturas, fondos y fotos del taller, sin marca. También las crea `pnpm obras`                  |
| `public/compartir/`                                           | La vista previa de cada obra en WhatsApp y redes. También la crea `pnpm obras`                   |
| `obra.html`                                                   | Plantilla de la ficha. `scripts/paginas.ts` la repite en `/obra/<obra>/`                         |
| `scripts/`                                                    | Preparación de las imágenes y su comprobación                                                    |
| `e2e/`                                                        | Pruebas en el navegador                                                                          |

Hay tres carpetas que **solo están en el ordenador** y no se suben a GitHub: `originales/` (fotos sin marca), `referencias/` (el catálogo) y `sin-usar/` (las propuestas descartadas). Guarda una copia aparte.

## Añadir una obra

1. Guarda la foto en `originales/<técnica>/nombre-de-la-obra.jpg`. Las técnicas son `acuarela`, `acrilico`, `oleo`, `grabado`, `dibujo`, `bajorrelieve`, `escultura`, `mascotas` y `encargo`.
2. Ejecuta `pnpm obras`. Crea las versiones para la web con la marca de agua y sin metadatos.
3. Completa su ficha (título, medidas y precio) en `src/datos/obras.json`.

Para retirar una obra, borra su foto y ejecuta `pnpm obras --limpiar`. También borra su ficha.
La fuerza de la marca se cambia en `MARCA`, al principio de `scripts/obras.ts`.

## Cambiar una miniatura, un fondo o una foto del taller

1. Pon el nombre de la foto en `src/datos/contenido.ts`. Las fotos que no son obras van en `originales/taller/`.
2. Ejecuta `pnpm obras`. Si el recorte corta algo importante, ajústalo en `ENCUADRES`, en `src/datos/recortes.ts`.

## Cambiar de dominio

Pon la dirección nueva en `src/datos/sitio.ts`. Los enlaces que se comparten y las redirecciones de la dirección antigua salen de ahí.

## Comprobaciones

| Orden                  | Qué hace                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm comprobar`       | Todo lo de abajo, en orden                                                                             |
| `pnpm lint`            | Errores y formato. `pnpm formato` los corrige                                                          |
| `pnpm test`            | Pruebas de los datos y los componentes                                                                 |
| `pnpm obras:comprobar` | Que todas las imágenes las haya creado `pnpm obras` y ningún original esté en git                      |
| `pnpm build`           | Tipos y compilación                                                                                    |
| `pnpm test:e2e`        | La web compilada en Chrome: ordenador, tableta y móvil, con accesibilidad. Necesita `pnpm build` antes |

## Publicar

1. Crea una rama, haz los cambios y súbela.
2. Abre un pull request. GitHub pasa todas las comprobaciones.
3. Al unirlo a `main`, la web se publica sola. Si algo falla, se queda la versión anterior.

La web se aloja en Cloudflare Pages, que publica la rama `publicada`. Esa rama la actualiza GitHub cuando pasan las comprobaciones: no hay que tocarla a mano.

La dirección antigua (`marcos-barranquero.github.io/debarrio`) sigue en GitHub Pages y solo lleva a la nueva. Las redirecciones las crea `scripts/redireccion.ts`.

## Pendiente antes del lanzamiento

- La biografía y los títulos con `"provisional": true` son inventados. Los tienen que confirmar Pablo y Sara.
- Todas las páginas llevan `noindex` para no salir en buscadores. Hay que quitarlo al lanzar la web.

Las obras y sus imágenes son de Pablo de Barrio y no se pueden usar sin su permiso.
