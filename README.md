# DEBARRIO

Web de Pablo de Barrio: obra original y encargos.

## Ponerla en marcha

```
pnpm install
pnpm dev
```

Hay cuatro propuestas para elegir una. `index.html` es un índice provisional para compararlas:

- `pez/`: portada interactiva y las obras en su propia página.
- `medusa/`: una sola página con una medusa en 3D que gira al bajar.
- `edificio/`: de la azotea al portal, una técnica en cada planta.
- `clasica/`: web tradicional de cuatro páginas, con cabecera arriba y menú lateral en móvil.

Las cuatro comparten textos y precios (`src/datos/contenido.ts`), contacto (`src/datos/contacto.ts`) y obras.

## Añadir una obra

1. Guarda la foto en `originales/<técnica>/nombre-de-la-obra.jpg`. Las técnicas son `acuarela`, `acrilico`, `oleo`, `grabado`, `dibujo`, `bajorrelieve`, `escultura` y `encargo`.
2. Ejecuta `pnpm obras`. Crea las versiones para la web con la marca de agua y sin metadatos.
3. Completa su ficha (título, medidas y precio) en `src/datos/obras.json`.

Para retirar una obra, borra su foto y ejecuta `pnpm obras --limpiar`.
La fuerza de la marca se cambia en `MARCA`, al principio de `scripts/obras.ts`.

`originales/` y `referencias/` no se suben a GitHub: guarda una copia aparte.
Antes de publicar, `pnpm obras:comprobar` avisa si hay alguna imagen sin marca.

Los títulos con `"provisional": true` son inventados y están por confirmar. La biografía también es provisional.

## Publicar

Cada `push` a `main` publica la web en GitHub Pages (`.github/workflows/publicar.yml`). Si `pnpm obras:comprobar` falla, no se publica.

Mientras sean propuestas, todas las páginas llevan `noindex` para no salir en buscadores. Hay que quitarlo en la versión definitiva.
