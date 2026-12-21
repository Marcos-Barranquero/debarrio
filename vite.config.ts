import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

const pagina = (ruta: string) => path.resolve(import.meta.dirname, ruta)

export default defineConfig({
  // Rutas relativas: funciona igual en usuario.github.io/repo y en un dominio propio.
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        inicio: pagina('index.html'),
        pez: pagina('pez/index.html'),
        obras: pagina('pez/obras.html'),
        medusa: pagina('medusa/index.html'),
        edificio: pagina('edificio/index.html'),
        clasica: pagina('clasica/index.html'),
        clasicaQuienSoy: pagina('clasica/quien-soy.html'),
        clasicaObras: pagina('clasica/obras.html'),
        clasicaContacto: pagina('clasica/contacto.html'),
      },
    },
  },
})
