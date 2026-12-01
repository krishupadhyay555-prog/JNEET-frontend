// Settings → "AI remembers my study progress": see the summary, turn off, turn on.
import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  expect((await page.request.post('/api/auth/login', { data: { email: 'e2e.profile@example.test', password: 'Zx9-Quartz-Lamp' } })).ok()).toBeTruthy()
  expect((await page.request.post('/api/user/accept-terms')).ok()).toBeTruthy()
  await page.request.patch('/api/user/preferences', { data: { aiMemory: true } })
})

test('see what the AI remembers, then switch it off and on', async ({ page }, info) => {
  await page.goto('/settings')
  const sw = page.getByRole('switch', { name: 'AI remembers my study progress' })
  await sw.scrollIntoViewIfNeeded()
  await expect(sw).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('button', { name: 'See what the AI remembers' }).click()
  const box = page.locator('pre', { hasText: 'STUDY PROFILE' })
  await expect(box).toContainText('Weakest chapters: Rotational Motion 25%')
  await expect(box).toContainText('Mistake Notebook: 1 open')
  await expect(box).not.toContainText('E2E Student')
  await expect(box).not.toContainText('e2e.profile@example.test')
  await page.screenshot({ path: `test-results/profile-${info.project.name}.png`, fullPage: false })

  await sw.click()
  await expect(page.getByText('AI memory is off. Your saved study summary was deleted.')).toBeVisible()
  await expect(sw).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByRole('button', { name: 'See what the AI remembers' })).toHaveCount(0)
  expect((await (await page.request.get('/api/user/study-profile')).json()).enabled).toBe(false)

  await page.reload()
  await expect(page.getByRole('switch', { name: 'AI remembers my study progress' })).toHaveAttribute('aria-checked', 'false')
  await page.getByRole('switch', { name: 'AI remembers my study progress' }).click()
  await expect(page.getByRole('switch', { name: 'AI remembers my study progress' })).toHaveAttribute('aria-checked', 'true')
})

test('Privacy Policy explains AI memory', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByText(/AI memory \(Settings/).first()).toBeVisible()
})
