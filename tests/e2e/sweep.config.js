// Playwright page sweep (backend/scripts/e2e/sweep-server.mjs + `npx vite` in frontend/).
import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: '.', workers: 1, testMatch: /sweep\.spec\.js/, reporter: 'list', timeout: 90_000,
  use: { baseURL: 'http://localhost:5173', channel: 'chrome' },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 768 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome', viewport: { width: 390, height: 844 } } },
  ],
})
