// Playwright for the growth harness (backend/scripts/e2e/growth-server.mjs
// on :5000 + `npx vite` on :5173). Phone 390px + laptop, system Chrome.
import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: '.', workers: 1, testMatch: /growth\.spec\.js/, reporter: 'list', timeout: 60_000,
  use: { baseURL: 'http://localhost:5173', channel: 'chrome', screenshot: 'only-on-failure' },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 768 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome', viewport: { width: 390, height: 844 } } },
  ],
})
