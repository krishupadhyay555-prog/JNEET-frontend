// "Listen" on an AI answer → our server → (fake) Sarvam → mp3 plays.
import { test, expect } from '@playwright/test'

const FAKE = 'http://127.0.0.1:5099'
test.beforeEach(async ({ page }) => {
  await fetch(`${FAKE}/_mode/ok`)
  const r = await page.request.post('/api/auth/login', { data: { email: 'e2e.voice@example.test', password: 'Zx9-Quartz-Lamp' } })
  expect(r.ok()).toBeTruthy()
  expect((await page.request.post('/api/user/accept-terms')).ok()).toBeTruthy()   // one-time policy popup
})

test('Listen reads the AI answer through Sarvam, formulas spoken as words', async ({ page }, info) => {
  await page.goto('/ask')
  const chats = page.getByRole('complementary', { name: 'Chats' })
  const session = chats.getByText("Newton's laws").first()
  // laptop: collapsed rail → "Chat history" expands it; phone: menu button opens the drawer
  await page.waitForLoadState('networkidle')
  if ((page.viewportSize()?.width ?? 0) >= 768) await chats.getByRole('button', { name: 'Chat history' }).click()
  else await page.getByRole('button', { name: 'Open sidebar' }).first().click()
  await session.click()
  await expect(page.getByText(/second law/).first()).toBeVisible()
  const [res] = await Promise.all([
    page.waitForResponse((x) => x.url().endsWith('/api/ai/tts')),
    page.getByRole('button', { name: 'Listen' }).first().click(),
  ])
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toMatch(/audio\/mpeg/)
  await expect(page.getByRole('button', { name: 'Stop' }).first().or(page.getByRole('button', { name: 'Listen' }).first())).toBeVisible()
  const calls = await (await fetch(`${FAKE}/_calls`)).json()
  const sent = calls.find((c) => c.text.includes('second law'))  // may come from the server's 3-day cache on a re-run
  expect(sent.model).toBe('bulbul:v4-flash')
  expect(sent.text).toContain('9.8 metre per second squared')
  expect(sent.text).toContain('19.6 newton')
  expect(sent.text).not.toMatch(/[$*\\^]/)
  expect(JSON.stringify(sent)).not.toContain('e2e.voice@example.test')
  await page.screenshot({ path: `test-results/voice-${info.project.name}.png` })
})

test('Sarvam rate-limited → friendly "Voice is busy" message, no raw error', async ({ page }) => {
  await fetch(`${FAKE}/_mode/429`)
  const r = await page.request.post('/api/ai/tts', { data: { text: `A brand new answer ${Date.now()} about torque.` } })
  expect(r.status()).toBe(503)
  expect(await r.json()).toMatchObject({ code: 'AI_BUSY', error: expect.stringMatching(/^Voice is busy/) })
})

test('Bengali answer → bn-IN voice; Urdu → "Voice isn\'t available for this language yet."', async ({ page }) => {
  const bn = await page.request.post('/api/ai/tts', { data: { text: `নিউটনের দ্বিতীয় সূত্র অনুযায়ী বল হল ভর এবং ত্বরণের গুণফল। ${Date.now()}` } })
  expect(bn.status()).toBe(200)
  const sent = (await (await fetch(`${FAKE}/_calls`)).json()).at(-1)
  expect(sent).toMatchObject({ language_code: 'bn-IN', speaker: 'roopa_bn_conversational' })
  const before = (await (await fetch(`${FAKE}/_calls`)).json()).length
  const ur = await page.request.post('/api/ai/tts', { data: { text: 'نیوٹن کا دوسرا قانون کہتا ہے کہ قوت کمیت اور اسراع کا حاصل ضرب ہے۔' } })
  expect(ur.status()).toBe(422)
  expect((await ur.json()).error).toBe("Voice isn't available for this language yet.")
  expect((await (await fetch(`${FAKE}/_calls`)).json()).length).toBe(before)
})
