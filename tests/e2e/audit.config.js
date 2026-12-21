// Pre-launch audit: key pages at 360 px + desktop, light + dark, screenshots + checks.
// Run: node backend/scripts/e2e/sweep-server.mjs & (cd frontend && npx vite) & npx playwright test -c tests/e2e/audit.config.js
import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: '.', workers: 1, testMatch: /audit\.spec\.js/, reporter: 'list', timeout: 180_000,
  use: { baseURL: 'http://localhost:5173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    { name: 'phone360', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } } },
  ],
})
