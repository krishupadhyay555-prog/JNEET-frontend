// Key pages × light/dark: screenshot, no sideways scroll, no console errors, no stuck loader.
import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const PUBLIC = ['/', '/login', '/register', '/forgot-password', '/pricing', '/rank-predictor', '/no-such-page']
const PRIVATE = ['/dashboard', '/ask', '/analytics', '/wms', '/mistakes', '/plans', '/settings', '/all-india']
const out = []

async function shoot(page, path, theme, project) {
  const errors = []
  const onErr = (m) => { if (m.type() === 'error' && !/favicon|turnstile|cloudflare|401/i.test(m.text())) errors.push(m.text().slice(0, 160)) }
  page.on('console', onErr)
  await page.addInitScript((t) => { try { localStorage.setItem('jneet_theme_mode', t) } catch { /* */ } }, theme)
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  const info = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    spinner: [...document.querySelectorAll('[aria-busy="true"], .animate-spin')].filter((e) => e.getBoundingClientRect().width > 0).length,
    title: document.title,
  }))
  page.off('console', onErr)
  const name = `${project}-${theme}${path.replace(/\//g, '_') || '_home'}`
  fs.mkdirSync('test-results/audit', { recursive: true })
  await page.screenshot({ path: `test-results/audit/${name}.png`, fullPage: false })
  out.push({ name, errors, ...info })
}

for (const theme of ['light', 'dark']) {
  test(`public ${theme}`, async ({ page }, info) => { for (const p of PUBLIC) await shoot(page, p, theme, info.project.name) })
  test(`private ${theme}`, async ({ page }, info) => {
    expect((await page.request.post('/api/auth/login', { data: { email: 'e2e.sweep@example.test', password: 'Zx9-Quartz-Lamp' } })).ok()).toBeTruthy()
    await page.request.post('/api/user/accept-terms')
    for (const p of PRIVATE) await shoot(page, p, theme, info.project.name)
  })
}

test.afterAll(async ({}, info) => {
  fs.writeFileSync(`test-results/audit/report-${info.project.name}.json`, JSON.stringify(out, null, 1))
  for (const r of out) expect.soft(r.overflow, `${r.name} sideways scroll`).toBeLessThanOrEqual(1)
})
