// ============================================================
//  JNEET+ AI — tests/all-india-practice.test.js  (12 Dec 2026)
//  Every closed All-India Mock = practice past paper (no script/cron):
//  listed after close (old ones too), never while open, no duplicates,
//  anyone can take it, rank list unchanged, left out of trends / Growth
//  Coach / AI memory. + English is the default study language.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'
import mongoose from 'mongoose'
import { connectTestDb, disconnectTestDb, signedInClient } from './helpers.js'
import User from '../models/User.js'
import TestAttempt from '../models/TestAttempt.js'
import AllIndiaMock from '../models/AllIndiaMock.js'
import { mockDoc, currentWeekKey } from '../services/allIndiaMock.js'
import { collectStudyHistory } from '../services/studyHistory.js'
import { getGrowthFacts, _resetFactsCache } from '../services/growthCoach/facts.js'
import { buildSystemPrompt } from '../services/ai/persona.js'
import { effectiveStudyLanguage } from '../utils/studyLanguage.js'

vi.mock('../services/emailService.js', async (orig) => (await import('./mailbox.js')).mailMock(orig))

beforeAll(connectTestDb)
afterAll(disconnectTestDb)
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), AllIndiaMock.deleteMany({})]); _resetFactsCache()
})

const snap = (i) => ({ questionId: new mongoose.Types.ObjectId(), source: 'bank', subject: 'Physics', chapter: 'Kinematics', type: 'mcq',
  questionText: `Q${i}?`, options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: `Because ${i}`, selectedIndex: null })
const paper = () => ({ questions: Array.from({ length: 4 }, (_, i) => snap(i)), maxMarks: 16, durationMinutes: 180 })
const make = (weekKey, opts) => AllIndiaMock.create(mockDoc('JEE', weekKey, paper(), opts))
const answers = (qs, idx) => qs.map((x) => ({ questionId: String(x.questionId), selectedIndex: idx }))

describe('closed All-India Mock → practice past paper', () => {
  it('closed (29 Nov-style old paper) and --practice papers listed once; open mock never', async () => {
    const old = await make('2026-11-29')
    await make('2026-12-06', { practiceOnly: true })
    const open = await make(currentWeekKey())                     // closes in the future
    const { c } = await signedInClient({ examMode: 'JEE' })
    const r = await c.get('/api/all-india')
    const weeks = r.body.practice.map((p) => p.weekKey)
    expect(weeks).toEqual(['2026-12-06', '2026-11-29'])           // newest first, no duplicates
    expect(weeks).not.toContain(open.weekKey)
    expect(r.body.practice.every((p) => p.status === 'practice')).toBe(true)
    expect(String(old._id)).toBe(r.body.practice[1].id)
  })

  it('anyone can practise (also who sat it); rank list unchanged; answers only after submit', async () => {
    const mock = await make('2026-11-29')
    const sat = await signedInClient({ examMode: 'JEE' })
    const userId = sat.student.id ?? sat.student._id
    await TestAttempt.create({ userId, examMode: 'JEE', subject: 'All Subjects', chapter: mock.title, mode: 'test', allIndiaMockId: mock._id,
      maxMarks: 16, durationMinutes: 180, questions: mock.questions.map((q) => ({ ...q.toObject(), selectedIndex: 1 })), totalQuestions: 4,
      status: 'submitted', startedAt: new Date(mock.opensAt.getTime() + 60_000), submittedAt: new Date(mock.opensAt.getTime() + 3_600_000), marksObtained: 16 })
    const before = (await sat.c.get(`/api/all-india/${mock._id}/leaderboard`)).body

    const missed = await signedInClient({ examMode: 'JEE' })
    for (const s of [sat, missed]) {
      const st = await s.c.post(`/api/all-india/${mock._id}/start`)
      expect(st.status).toBe(200)
      expect(st.body.practice).toBe(true)
      expect(st.body.questions[0].correctIndex).toBeUndefined()   // no answers before submit
      const att = await TestAttempt.findById(st.body.attemptId).lean()
      expect(att.allIndiaMockId ?? null).toBeNull()
      expect(String(att.practiceOfMockId)).toBe(String(mock._id))
      const done = await s.c.post(`/api/test/${st.body.attemptId}/submit`).send({ answers: answers(att.questions, 0) })
      expect(done.status).toBe(200)
      expect(done.body.marksObtained ?? done.body.attempt?.marksObtained).toBe(-4)   // strict NTA: 4 wrong × −1
    }
    const after = (await sat.c.get(`/api/all-india/${mock._id}/leaderboard`)).body
    expect(after.participants ?? after.total).toBe(before.participants ?? before.total)
    expect(JSON.stringify(after.top ?? after.rows ?? after.leaderboard)).toBe(JSON.stringify(before.top ?? before.rows ?? before.leaderboard))
  })

  it('practice attempts are not counted in trends, Growth Coach or AI memory', async () => {
    const mock = await make('2026-11-29')
    const s = await signedInClient({ examMode: 'JEE' })
    const userId = String(s.student.id ?? s.student._id)
    const st = await s.c.post(`/api/all-india/${mock._id}/start`)
    const att = await TestAttempt.findById(st.body.attemptId).lean()
    await s.c.post(`/api/test/${st.body.attemptId}/submit`).send({ answers: answers(att.questions, 1) })
    expect((await TestAttempt.findById(st.body.attemptId).lean()).status).toBe('submitted')

    const facts = await getGrowthFacts(userId, 'JEE')
    expect(facts.totals.attempts).toBe(0)
    const hist = await collectStudyHistory(userId, 'JEE')
    expect(JSON.stringify(hist)).not.toMatch(/Kinematics/)
    const wms = await s.c.get('/api/wms/summary')
    expect(JSON.stringify(wms.body)).not.toMatch(/Kinematics/)
  })
})

describe('English by default', () => {
  it('new user → English in profile, AI chat, coach; old "auto" read as English; no Match my language', async () => {
    const { c, student } = await signedInClient({ examMode: 'NEET' })
    const userId = student.id ?? student._id
    expect((await User.findById(userId).lean()).studyLanguage).toBe('english')
    const me = await c.get('/api/user/profile').catch(() => null)
    if (me?.body?.student) expect(me.body.student.studyLanguage).toBe('english')
    expect(buildSystemPrompt({ examMode: 'NEET' })).toMatch(/student chose English/)
    expect(effectiveStudyLanguage('auto')).toBe('english')
    expect(effectiveStudyLanguage(undefined)).toBe('english')

    await User.updateOne({ _id: userId }, { studyLanguage: 'auto' })   // existing user who never chose
    const g = await c.get('/api/growth-coach')
    expect(g.body.coach?.lowData ?? '').toMatch(/^(The more tests|)/)
    expect(g.body.coach?.lowData ?? '').not.toMatch(/Jitne/)

    const p = await c.patch('/api/user/preferences').send({ studyLanguage: 'match' })   // old app value
    expect(p.body.student.studyLanguage).toBe('english')
    expect(buildSystemPrompt({ examMode: 'NEET', studyLanguage: 'match' })).toMatch(/student chose English/)
    const h = await c.patch('/api/user/preferences').send({ studyLanguage: 'hinglish' })
    expect(h.body.student.studyLanguage).toBe('hinglish')
  })
})
