// Growth flow: invite card → /r/CODE link → sign-up banner; share score
// card image; creator code applied at checkout.
import { test, expect } from '@playwright/test'

const login = async (page) => {
  expect((await page.request.post('/api/auth/login', { data: { email: 'e2e.growth@example.test', password: 'Zx9-Quartz-Lamp' } })).ok()).toBeTruthy()
  await page.request.post('/api/user/accept-terms')
}
const noOverflow = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

test('invite friends card and /r/CODE link', async ({ page, browser }, info) => {
  await login(page)
  await page.goto('/dashboard')
  const card = page.getByRole('region', { name: 'Invite friends' })
  await expect(card.getByText('KRISH7Q')).toBeVisible()
  await expect(card.getByText('0/3 friends')).toBeVisible()
  expect(await card.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toContain(encodeURIComponent('https://jneetai.com/r/KRISH7Q'))
  await noOverflow(page)
  await card.screenshot({ path: `test-results/invite-${info.project.name}.png` })

  const guest = await browser.newPage({ viewport: page.viewportSize() })
  await guest.goto('/r/krish7q')
  await expect(guest).toHaveURL(/\/register\?ref=KRISH7Q/)
  await expect(guest.getByText('Krish invited you.')).toBeVisible()
  expect(await guest.evaluate(() => JSON.parse(localStorage.getItem('jn_ref')).code)).toBe('KRISH7Q')
  await guest.close()
})

test('share score card: image made on the device, first name optional', async ({ page }, info) => {
  const id = await (await fetch('http://127.0.0.1:5097')).text()
  await login(page)
  await page.goto(`/test/result/${id}`)
  await page.getByRole('button', { name: 'Share score' }).click()
  const dialog = page.getByRole('dialog', { name: 'Share your score' })
  const img = dialog.getByRole('img', { name: 'Score card: 15 out of 20' })
  await expect(img).toBeVisible()
  const size = await img.evaluate((el) => new Promise((r) => (el.complete ? r([el.naturalWidth, el.naturalHeight]) : (el.onload = () => r([el.naturalWidth, el.naturalHeight])))))
  expect(size).toEqual([1080, 1350])
  const name = dialog.getByRole('checkbox', { name: /Show my first name/ })
  await expect(name).toBeChecked()                                       // adult: on by default
  await name.uncheck()
  await expect(img).toBeVisible()
  expect(await dialog.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toContain(encodeURIComponent('free-mock?ref=KRISH7Q&utm_source=share&utm_medium=card'))
  await noOverflow(page)
  await dialog.screenshot({ path: `test-results/share-${info.project.name}.png` })
})

test('creator code at checkout shows ₹50 off; invite code is refused', async ({ page }) => {
  await login(page)
  await page.goto('/plans')
  const field = page.getByPlaceholder('Creator code (optional)')
  await field.fill('krish7q')
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(page.getByRole('alert')).toContainText('friend invite code')
  await field.fill('rahul15')
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'RAHUL15' })).toContainText('₹50 off an Exam Pass')
  await noOverflow(page)
})
