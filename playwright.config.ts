import { defineConfig, devices } from '@playwright/test'

const URL = 'http://localhost:4173/debarrio/'

// Usa el Chrome instalado y la web compilada, en la misma ruta que GitHub Pages.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: URL, channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'ordenador', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'movil', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: 'pnpm preview --port 4173 --strictPort', url: URL, reuseExistingServer: false },
})
