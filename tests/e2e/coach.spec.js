// AI coach under a test result: only our numbers survive, redo buttons jump to the question.
import { test, expect } from '@playwright/test'

test('coach shows checked advice; invented numbers and question numbers are dropped', async ({ page }, info) => {
  const id = await (await fetch('http://127.0.0.1:5097')).text()
  expect((await page.request.post('/api/auth/login', { data: { email: 'e2e.coach@example.test', password: 'Zx9-Quartz-Lamp' } })).ok()).toBeTruthy()
  expect((await page.request.post('/api/user/accept-terms')).ok()).toBeTruthy()
  await page.goto(`/test/result/${id}`)
  const coach = page.getByRole('region', { name: 'Your test coach' })
  await expect(coach.getByText('You scored 39/68 with 69% accuracy.')).toBeVisible()
  await expect(coach.getByText(/4321/)).toHaveCount(0)
  await expect(coach.getByRole('button', { name: 'Go to question 77' })).toHaveCount(0)
  await coach.screenshot({ path: `test-results/coach-${info.project.name}.png` })
  const q5 = coach.getByRole('button', { name: 'Go to question 5' })
  const box = await q5.boundingBox()
  expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44)
  await q5.click()
  await expect(page.locator('#q-5')).toBeInViewport()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
