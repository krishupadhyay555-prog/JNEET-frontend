// Voice ("Listen", Elite) on Sarvam Bulbul V4 Flash, OpenAI fallback only
// until 6 Jan 2027. No real network: fetch is replaced per test.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'

vi.hoisted(() => { process.env.OPENAI_API_KEY = 'sk-test-not-real'; process.env.SARVAM_API_KEY = 'sarvam-test-not-real' })
vi.mock('../services/emailService.js', async (orig) => (await import('./mailbox.js')).mailMock(orig))

import mongoose from 'mongoose'
import { connectTestDb, disconnectTestDb, signedInClient } from './helpers.js'
import User from '../models/User.js'
import AiUsage from '../models/AiUsage.js'
import {
  speakable, detectStyle, detectLanguage, voiceFor, ttsHash, splitForTts, languageCodeFor, sarvamCostInr, speak, ttsConfigured,
  SARVAM_URL, SARVAM_MODEL, SARVAM_SPEAKER_DEFAULT, SARVAM_MAX_CHARS, OPENAI_TTS_SHUTDOWN,
} from '../services/ai/tts.js'

// The usage ledger is written without blocking the reply: wait for it (CI is slower).
async function eventually(read, tries = 40) {
  for (let i = 0; i < tries; i++) { const v = await read(); if (v) return v; await new Promise((r) => setTimeout(r, 25)) }
  return read()
}
import { _resetCapCache } from '../services/ai/monthlyCap.js'

const mp3 = (n = 4) => Buffer.alloc(n, 7).toString('base64')
const realFetch = global.fetch
let calls
function mockFetch(handler) {
  calls = { sarvam: [], openai: 0 }
  global.fetch = vi.fn(async (url, opts) => {
    if (String(url) === SARVAM_URL) {
      const body = JSON.parse(opts.body)
      calls.sarvam.push({ headers: opts.headers, body })
      return handler(body, calls.sarvam.length)
    }
    if (String(url).includes('/audio/speech')) { calls.openai += 1; return new Response(new Uint8Array([9, 9, 9]), { status: 200 }) }
    return realFetch(url, opts)
  })
}
const ok = (n) => new Response(JSON.stringify({ request_id: 'r', audios: [mp3(n)] }), { status: 200, headers: { 'Content-Type': 'application/json' } })
const fail = (status, code) => new Response(JSON.stringify({ error: { message: 'x', code } }), { status })

beforeAll(connectTestDb)
afterAll(disconnectTestDb)
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), AiUsage.deleteMany({}), mongoose.connection.collection('ttsaudios').deleteMany({}).catch(() => {})])
  _resetCapCache()
  process.env.SARVAM_API_KEY = 'sarvam-test-not-real'
})
afterEach(() => { global.fetch = realFetch })

async function eliteClient() {
  const s = await signedInClient({ examMode: 'JEE' })
  await User.updateOne({ email: s.body.email }, { $set: { plan: 'elite', planExpiresAt: null } })
  return s
}

describe('speakable(): formulas and units read like a teacher', () => {
  it.each([
    ['$a = 9.8 m/s^2$', 'a equals 9.8 metre per second squared'],
    ['speed 20 m/s.', 'speed 20 metre per second.'],
    ['$v_0 = 5$ m/s', 'v naught equals 5 metre per second'],
    ['$E = mc^2$', 'E equals mc squared'],
    ['$1.6 \\times 10^{-19}$ C', '1.6 into ten to the power minus 19 coulomb'],
    ['10 Ω and 27 °C', '10 ohm and 27 degree Celsius'],
    ['$\\frac{1}{2}mv^2$', '1 by 2 mv squared'],
    ['ΔG = ΔH − TΔS', 'delta G equals delta H minus T delta S'],
    ['-20 kJ/mol', 'minus 20 kilojoule per mole'],
    ['k ∝ T, √2 ≈ 1.41', 'k is proportional to T, root 2 approximately 1.41'],
    ['$30^\\circ$', '30 degree'],
  ])('%s', (input, out) => { expect(speakable(input)).toBe(out) })

  it('keeps prose dashes and words like "and/or" intact, drops markdown', () => {
    expect(speakable('**Newton** - first law, and/or `code`')).toBe('Newton - first law, and/or code')
  })
  it('does not turn plain words into units', () => {
    expect(speakable('5 apples and 3 ki baatein')).toBe('5 apples and 3 ki baatein')
  })
})

describe('language + voice choice', () => {
  it('detects English, Hindi (Devanagari) and Hinglish', () => {
    expect(detectStyle('The net force on the block is zero, so it moves with constant velocity.')).toBe('en')
    expect(detectStyle('न्यूटन का दूसरा नियम: F = ma, यानी बल = द्रव्यमान × त्वरण।')).toBe('hi')
    expect(detectStyle('Newton ka pehla niyam: jab tak koi force nahi lagta, body rest mein rehti hai.')).toBe('hinglish')
  })
  it('Hindi → hi-IN; English and Roman Hinglish → en-IN (English numbers/units)', () => {
    expect(languageCodeFor('hi')).toBe('hi-IN')
    expect(languageCodeFor('en')).toBe('en-IN')
    expect(languageCodeFor('hinglish')).toBe('en-IN')
  })
  it('splits long text at sentence ends, every piece under Sarvam\'s 2,500 limit', () => {
    const text = Array.from({ length: 120 }, (_, i) => `Sentence number ${i} explains one idea clearly.`).join(' ')
    const parts = splitForTts(text)
    expect(parts.length).toBeGreaterThan(1)
    expect(parts.every((p) => p.length <= SARVAM_MAX_CHARS && /\.$/.test(p))).toBe(true)
    expect(parts.join(' ')).toBe(text)
    const giant = 'word '.repeat(1500)                     // no sentence end at all
    expect(splitForTts(giant).every((p) => p.length <= SARVAM_MAX_CHARS)).toBe(true)
  })
  it('costs ₹20 per 10,000 characters', () => {
    expect(sarvamCostInr(10_000)).toBe(20)
    expect(sarvamCostInr(1)).toBeCloseTo(0.002)
  })
})

describe('POST /api/ai/tts on Sarvam', () => {
  it('sends only the answer text (no personal data) with model, voice, mp3 and preprocessing; caches the mp3', async () => {
    mockFetch(() => ok(8))
    const { c, body } = await eliteClient()
    const a = await c.post('/api/ai/tts').send({ text: 'Newton ka **pehla** niyam: $F = ma$' })
    expect(a.status).toBe(200)
    expect(a.headers['content-type']).toMatch(/audio\/mpeg/)
    expect(a.headers['x-tts-cached']).toBe('0')
    expect(calls.sarvam).toHaveLength(1)
    const { headers, body: sent } = calls.sarvam[0]
    expect(headers['api-subscription-key']).toBe('sarvam-test-not-real')
    expect(sent).toEqual({
      text: 'Newton ka pehla niyam: F equals ma', language_code: 'en-IN', model: SARVAM_MODEL, speaker: SARVAM_SPEAKER_DEFAULT,
      pace: 1, speech_sample_rate: 24000, output_audio_codec: 'mp3', enable_preprocessing: true,
    })
    const wire = JSON.stringify(calls.sarvam)
    const u = await User.findOne({ email: body.email }).lean()
    for (const secret of [u.email, u.name, String(u._id)]) expect(wire).not.toContain(secret)

    const b = await c.post('/api/ai/tts').send({ text: 'Newton ka **pehla** niyam: $F = ma$' })
    expect(b.headers['x-tts-cached']).toBe('1')
    expect(calls.sarvam).toHaveLength(1)
    expect(calls.openai).toBe(0)
  })

  it('logs the cost in ₹ per character in AiUsage', async () => {
    mockFetch(() => ok())
    const { c } = await eliteClient()
    const text = 'The work done is force times displacement.'
    await c.post('/api/ai/tts').send({ text })
    const row = await eventually(() => AiUsage.findOne({ kind: 'voice' }).lean())
    expect(row).toMatchObject({ model: SARVAM_MODEL, status: 'ok', usedFallback: false })
    expect(row.costInr).toBeCloseTo(speakable(text).length * 0.002, 6)
  })

  it('reads a long answer in several requests and joins the audio in order', async () => {
    mockFetch((b, n) => new Response(JSON.stringify({ audios: [Buffer.from(`#${n}|`).toString('base64')] }), { status: 200 }))
    const { c } = await eliteClient()
    const text = Array.from({ length: 80 }, (_, i) => `Step ${i}: we apply conservation of energy here.`).join(' ')
    const r = await c.post('/api/ai/tts').buffer(true).parse((res, cb) => { const d = []; res.on('data', (x) => d.push(x)); res.on('end', () => cb(null, Buffer.concat(d))) }).send({ text })
    expect(r.status).toBe(200)
    expect(calls.sarvam.length).toBeGreaterThan(1)
    expect(calls.sarvam.every((x) => x.body.text.length <= SARVAM_MAX_CHARS)).toBe(true)
    expect(r.body.toString()).toMatch(/^(#\d\|)+$/)
  })

  it('retries once on 429, then succeeds', async () => {
    mockFetch((b, n) => (n === 1 ? fail(429, 'rate_limit_exceeded_error') : ok()))
    const { c } = await eliteClient()
    const r = await c.post('/api/ai/tts').send({ text: 'Hello there, student.' })
    expect(r.status).toBe(200)
    expect(calls.sarvam).toHaveLength(2)
    expect(calls.openai).toBe(0)
  })

  it('Sarvam down → OpenAI fallback (before 6 Jan 2027), not cached', async () => {
    mockFetch(() => fail(500, 'internal_server_error'))
    const { c } = await eliteClient()
    const r = await c.post('/api/ai/tts').send({ text: 'Hello there, student.' })
    if (Date.now() < OPENAI_TTS_SHUTDOWN.getTime()) {
      expect(r.status).toBe(200)
      expect(calls.openai).toBe(1)
      expect(await eventually(() => AiUsage.countDocuments({ usedFallback: true }))).toBe(1)
      expect(await eventually(() => AiUsage.countDocuments({ status: 'error', model: SARVAM_MODEL }))).toBe(1)
      const again = await c.post('/api/ai/tts').send({ text: 'Hello there, student.' })
      expect(again.headers['x-tts-cached']).toBe('0')
    } else {
      expect(r.status).toBe(503)
    }
  })

  it('a 400 from Sarvam is not retried', async () => {
    mockFetch(() => fail(400, 'invalid_request_error'))
    await expect(speak('Hello there.', { userId: new mongoose.Types.ObjectId(), plan: 'elite', now: OPENAI_TTS_SHUTDOWN }))
      .rejects.toMatchObject({ name: 'AiProviderError', status: 400 })
    expect(calls.sarvam).toHaveLength(1)
  })

  it('from 6 Jan 2027 the OpenAI fallback is off: Sarvam failure → friendly error, no OpenAI call', async () => {
    mockFetch(() => fail(503, 'gateway_timeout_error'))
    await expect(speak('Hello there.', { userId: new mongoose.Types.ObjectId(), plan: 'elite', now: OPENAI_TTS_SHUTDOWN }))
      .rejects.toMatchObject({ name: 'AiProviderError' })
    expect(calls.openai).toBe(0)
    delete process.env.SARVAM_API_KEY
    expect(ttsConfigured(OPENAI_TTS_SHUTDOWN)).toBe(false)
    expect(ttsConfigured(new Date('2026-12-01T00:00:00Z'))).toBe(true)
  })

  it('timeout → friendly 503 "Voice is busy"', async () => {
    const err = Object.assign(new Error('t'), { name: 'TimeoutError' })
    calls = { sarvam: [], openai: 0 }
    global.fetch = vi.fn(async (url, o) => { if (String(url) === SARVAM_URL) throw err; return String(url).includes('/audio/speech') ? Promise.reject(err) : realFetch(url, o) })
    const { c } = await eliteClient()
    const r = await c.post('/api/ai/tts').send({ text: 'Hello there, student.' })
    expect(r.status).toBe(503)
    expect(r.body).toMatchObject({ code: 'AI_BUSY', error: expect.stringMatching(/Voice is busy/) })
  })

  it('refuses when this clip would pass the monthly ₹ cap', async () => {
    mockFetch(() => ok())
    const { c, body } = await eliteClient()
    const u = await User.findOne({ email: body.email })
    const { istDayKey } = await import('../services/ai/quota.js')
    await AiUsage.create({ userId: u._id, day: istDayKey(), kind: 'chat', plan: 'elite', model: 'x', status: 'ok', costInr: 99.995 })
    const r = await c.post('/api/ai/tts').send({ text: 'A fairly long sentence that would cost more than half a paisa to read aloud.' })
    expect(r.status).toBe(429)
    expect(r.body.code).toBe('MONTHLY_CAP')
    expect(calls.sarvam).toHaveLength(0)
  })

  it('never serves or caches audio over 2.5 MB', async () => {
    mockFetch(() => ok(2_600_000))
    const { c } = await eliteClient()
    const r = await c.post('/api/ai/tts').send({ text: 'Hello there, student.' })
    expect(r.status).toBe(413)
    expect(r.body.code).toBe('TOO_LONG')
  })

  it('is Elite only and respects the parent-consent lock', async () => {
    mockFetch(() => ok())
    const { c, body } = await signedInClient()
    expect((await c.post('/api/ai/tts').send({ text: 'Hello' })).body.code).toBe('PLAN_REQUIRED')
    await User.updateOne({ email: body.email }, { $set: { plan: 'elite', planExpiresAt: new Date(Date.now() + 864e5), dateOfBirth: new Date(Date.now() - 15 * 365.25 * 864e5), 'consent.ageGroup': 'minor', 'consent.parentStatus': 'pending' } })
    const r = await c.post('/api/ai/tts').send({ text: 'Hello there' })
    expect(r.status).toBe(403)
    expect(calls.sarvam).toHaveLength(0)
  })
})

// ── Every chat language Sarvam v4 Flash reads ──────────────────
const SAMPLES = {
  hi: ['न्यूटन का दूसरा नियम कहता है कि बल द्रव्यमान और त्वरण का गुणनफल है। यह बहुत ज़रूरी है।', 'hi-IN', SARVAM_SPEAKER_DEFAULT],
  mr: ['न्यूटनचा दुसरा नियम म्हणजे बल हे वस्तुमान आणि त्वरण यांचा गुणाकार आहे. हे सूत्र महत्त्वाचे आहे आणि ते लक्षात ठेवा.', 'mr-IN', 'ishita_mr_conversational'],
  bn: ['নিউটনের দ্বিতীয় সূত্র অনুযায়ী বল হল ভর এবং ত্বরণের গুণফল।', 'bn-IN', 'roopa_bn_conversational'],
  gu: ['ન્યૂટનનો બીજો નિયમ કહે છે કે બળ દળ અને પ્રવેગનો ગુણાકાર છે.', 'gu-IN', 'pooja_gu_conversational'],
  pa: ['ਨਿਊਟਨ ਦਾ ਦੂਜਾ ਨਿਯਮ ਕਹਿੰਦਾ ਹੈ ਕਿ ਬਲ ਪੁੰਜ ਅਤੇ ਪ੍ਰਵੇਗ ਦਾ ਗੁਣਨਫਲ ਹੈ।', 'pa-IN', 'harpreet_pa_narration'],
  od: ['ନିଉଟନଙ୍କ ଦ୍ୱିତୀୟ ନିୟମ ଅନୁସାରେ ବଳ ବସ୍ତୁତ୍ୱ ଓ ତ୍ୱରଣର ଗୁଣଫଳ।', 'od-IN', SARVAM_SPEAKER_DEFAULT],
  ta: ['நியூட்டனின் இரண்டாம் விதிப்படி விசை நிறை மற்றும் முடுக்கத்தின் பெருக்கல் ஆகும். F = ma.', 'ta-IN', 'gokul_ta_narration'],
  te: ['న్యూటన్ రెండవ నియమం ప్రకారం బలం ద్రవ్యరాశి మరియు త్వరణం యొక్క లబ్ధం.', 'te-IN', 'kavitha_te_conversation'],
  kn: ['ನ್ಯೂಟನ್‌ನ ಎರಡನೇ ನಿಯಮದ ಪ್ರಕಾರ ಬಲವು ದ್ರವ್ಯರಾಶಿ ಮತ್ತು ವೇಗೋತ್ಕರ್ಷದ ಗುಣಲಬ್ಧ.', 'kn-IN', 'chaitra_kn_conversation'],
  ml: ['ന്യൂട്ടന്റെ രണ്ടാം നിയമപ്രകാരം ബലം പിണ്ഡത്തിന്റെയും ത്വരണത്തിന്റെയും ഗുണനഫലമാണ്.', 'ml-IN', SARVAM_SPEAKER_DEFAULT],
  en: ['The net force equals mass times acceleration, so F = ma.', 'en-IN', SARVAM_SPEAKER_DEFAULT],
  hinglish: ['Newton ka second law kehta hai ki force mass aur acceleration ka product hai.', 'en-IN', SARVAM_SPEAKER_DEFAULT],
}

describe('voice for every chat language', () => {
  it.each(Object.entries(SAMPLES))('%s → right language_code + voice', (lang, [text, code, speaker]) => {
    expect(detectLanguage(text)).toBe(lang)
    expect(voiceFor(speakable(text))).toEqual({ lang, code, speaker })
  })
  it('Hindi sentences with a few Marathi-looking words stay Hindi', () => {
    expect(detectLanguage('यह नियम है और बल का मान 10 N है, ते देखो।')).toBe('hi')
  })
  it('Urdu (and other scripts Sarvam cannot read) → unsupported', () => {
    expect(detectLanguage('نیوٹن کا دوسرا قانون کہتا ہے کہ قوت کمیت اور اسراع کا حاصل ضرب ہے۔')).toBe('unsupported')
    expect(voiceFor('牛顿第二定律')).toBeNull()
    expect(detectLanguage('Newton second law says F = ma. (نیوٹن)')).toBe('en')   // mostly English → still read
  })
  it('SARVAM_TTS_SPEAKER overrides en/hi only, never a language with its own voice', () => {
    process.env.SARVAM_TTS_SPEAKER = 'shubh_enhi_companion'
    try {
      expect(voiceFor(SAMPLES.hi[0]).speaker).toBe('shubh_enhi_companion')
      expect(voiceFor(SAMPLES.en[0]).speaker).toBe('shubh_enhi_companion')
      expect(voiceFor(SAMPLES.bn[0]).speaker).toBe('roopa_bn_conversational')
    } finally { delete process.env.SARVAM_TTS_SPEAKER }
  })
  it('cache key includes language and speaker', () => {
    const t = 'same text'
    expect(ttsHash(t, { code: 'en-IN', speaker: 'a' })).not.toBe(ttsHash(t, { code: 'hi-IN', speaker: 'a' }))
    expect(ttsHash(t, { code: 'en-IN', speaker: 'a' })).not.toBe(ttsHash(t, { code: 'en-IN', speaker: 'b' }))
  })

  it('API: each language reaches the fake Sarvam with its code + voice', async () => {
    mockFetch(() => ok())
    const { c } = await eliteClient()
    for (const [lang, [text, code, speaker]] of Object.entries(SAMPLES)) {
      const r = await c.post('/api/ai/tts').send({ text })
      expect(r.status, lang).toBe(200)
      expect(calls.sarvam.at(-1).body, lang).toMatchObject({ language_code: code, speaker, model: SARVAM_MODEL })
    }
    expect(calls.sarvam).toHaveLength(Object.keys(SAMPLES).length)
  })

  it('API: Urdu → friendly message, no paid call, nothing logged', async () => {
    mockFetch(() => ok())
    const { c, body } = await eliteClient()
    const me = await User.findOne({ email: body.email }).select('_id').lean()
    const r = await c.post('/api/ai/tts').send({ text: 'نیوٹن کا دوسرا قانون کہتا ہے کہ قوت کمیت اور اسراع کا حاصل ضرب ہے۔' })
    expect(r.status).toBe(422)
    expect(r.body).toEqual({ success: false, code: 'VOICE_LANG', error: "Voice isn't available for this language yet." })
    expect(calls.sarvam).toHaveLength(0)
    expect(calls.openai).toBe(0)
    // Only this student's rows: a late usage write from the previous test made this flaky in CI.
    expect(await AiUsage.countDocuments({ userId: me._id })).toBe(0)
  })

  it('API: changing the voice does not replay the old cached audio', async () => {
    mockFetch(() => ok())
    const { c } = await eliteClient()
    await c.post('/api/ai/tts').send({ text: SAMPLES.en[0] })
    process.env.SARVAM_TTS_SPEAKER = 'shubh_enhi_companion'
    try {
      const r = await c.post('/api/ai/tts').send({ text: SAMPLES.en[0] })
      expect(r.headers['x-tts-cached']).toBe('0')
      expect(calls.sarvam).toHaveLength(2)
    } finally { delete process.env.SARVAM_TTS_SPEAKER }
  })
})
