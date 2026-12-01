// Playwright for the study-profile harness (backend/scripts/e2e/profile-server.mjs
// on :5000 + `npx vite` on :5173). Phone + laptop, system Chrome.
import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: '.', testMatch: /profile\.spec\.js/, workers: 1, reporter: 'list', timeout: 60_000,
  use: { baseURL: 'http://localhost:5173', channel: 'chrome' },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 768 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
})
