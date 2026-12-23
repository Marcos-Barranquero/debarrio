import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const pagina = (ruta: string) => path.resolve(import.meta.dirname, ruta)

export default defineConfig({
  // Rutas relativas: funciona igual en usuario.github.io/repo y en un dominio propio.
  base: './',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './src/pruebas.ts',
  },
  build: {
    rollupOptions: {
      input: {
        inicio: pagina('index.html'),
        quienSoy: pagina('quien-soy.html'),
        obras: pagina('obras.html'),
        contacto: pagina('contacto.html'),
      },
    },
  },
})
