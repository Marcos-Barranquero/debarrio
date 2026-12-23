import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { paginas } from './scripts/paginas.ts'

export default defineConfig({
  plugins: [react(), paginas()],
  // Una dirección que no existe da error, en vez de enseñar el inicio.
  appType: 'mpa',
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './src/pruebas.ts',
  },
})
