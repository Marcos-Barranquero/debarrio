import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { paginas } from './scripts/paginas.ts'

const pagina = (ruta: string) => path.resolve(import.meta.dirname, ruta)

export default defineConfig({
  // Rutas relativas: funciona igual en la raíz de un dominio que dentro de una carpeta.
  base: './',
  plugins: [react(), paginas()],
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
        obra: pagina('obra.html'),
      },
    },
  },
})
