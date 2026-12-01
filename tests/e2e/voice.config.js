// Playwright for the local voice harness (backend/scripts/e2e/voice-server.mjs
// on :5000 + `npx vite` on :5173). Phone + laptop, system Chrome.
import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: '.', workers: 1, testMatch: /voice\.spec\.js/, reporter: 'list', timeout: 60_000,
  use: { baseURL: 'http://localhost:5173', channel: 'chrome', screenshot: 'only-on-failure' },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 768 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
})
