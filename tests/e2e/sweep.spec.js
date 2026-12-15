// Every page, logged out + logged in, laptop + 390 px phone: no console
// errors, no failed API calls (5xx / unexpected 404), no sideways scroll.
// Writes test-results/sweep-<project>.json with the small tap targets too.
import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const PUBLIC = ['/', '/login', '/register', '/forgot-password', '/about', '/pricing', '/privacy', '/terms', '/refund', '/delivery',
  '/contact', '/rank-predictor', '/jee-main-rank-predictor', '/neet-rank-predictor', '/free-mock', '/r/NOPE123', '/no-such-page']
const PRIVATE = ['/dashboard', '/ask', '/profile', '/settings', '/wms', '/analytics', '/tests', '/all-india', '/revision', '/mistakes',
  '/notes', '/oneshot', '/plans', '/pyq', '/pyq/chapter']
const report = []

async function visit(page, path) {
  const errors = []; const bad = []
  const onConsole = (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) }
  const onPageErr = (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`)
  const onResp = (r) => { const u = r.url(); if (u.includes('/api/') && r.status() >= 400 && r.status() !== 401) bad.push(`${r.status()} ${new URL(u).pathname}`) }
  page.on('console', onConsole); page.on('pageerror', onPageErr); page.on('response', onResp)
  await page.goto(path, { waitUntil: 'networkidle' }).catch((e) => errors.push(`goto: ${e.message.slice(0, 120)}`))
  await page.waitForTimeout(400)
  const info = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth - window.innerWidth
    const small = [...document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]), select')]
      .filter((el) => {
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false
        const a = getComputedStyle(el, '::after'); const hit = a.content !== 'none' && a.position === 'absolute'
        const w = Math.max(r.width, hit ? parseFloat(a.width) || 0 : 0); const h = Math.max(r.height, hit ? parseFloat(a.height) || 0 : 0)
        const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.parentElement?.textContent.trim() !== el.textContent.trim()
        return !inline && h < 44 && w < 44
      })
      .map((el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.tagName).trim().slice(0, 30))
    const unnamed = [...document.querySelectorAll('button, a[href]')].filter((el) => el.getBoundingClientRect().width > 0
      && !(el.getAttribute('aria-label') || el.textContent.trim() || el.getAttribute('title'))).length
    const inputsNoLabel = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter((el) => el.getBoundingClientRect().width > 0
      && !(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('placeholder'))).length
    return { overflow, small: small.slice(0, 15), smallCount: small.length, unnamed, inputsNoLabel, title: document.title }
  })
  page.off('console', onConsole); page.off('pageerror', onPageErr); page.off('response', onResp)
  return { path, errors, bad, ...info }
}

test('public pages', async ({ page }) => {
  for (const p of PUBLIC) report.push(await visit(page, p))
})

test('logged-in pages', async ({ page }) => {
  expect((await page.request.post('/api/auth/login', { data: { email: 'e2e.sweep@example.test', password: 'Zx9-Quartz-Lamp' } })).ok()).toBeTruthy()
  await page.request.post('/api/user/accept-terms')
  for (const p of PRIVATE) report.push(await visit(page, p))
})

test.afterAll(async ({}, info) => {
  fs.mkdirSync('test-results', { recursive: true })
  fs.writeFileSync(`test-results/sweep-${info.project.name}.json`, JSON.stringify(report, null, 1))
})
