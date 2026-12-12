// ============================================================
//  JNEET+ AI — tests/all-india-paper.test.js  (12 Dec 2026)
//  All-India paper: 75–80% PYQs + tough bank, every question verified,
//  no PYQ reused from earlier papers, the laptop script skips weeks with
//  sittings, a missed week becomes a practice paper (no rank list).
// ============================================================

import fs from 'fs'
import os from 'os'
import path from 'path'
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'
import { connectTestDb, disconnectTestDb, signedInClient } from './helpers.js'
import User from '../models/User.js'
import Question from '../models/Question.js'
import TestAttempt from '../models/TestAttempt.js'
import AllIndiaMock from '../models/AllIndiaMock.js'
import { buildVerifiedPaper, ALL_INDIA_MIX } from '../services/allIndiaMock.js'
import { verifyPaper, mixOf } from '../services/allIndiaVerify.js'
import { run, parseArgs } from '../scripts/buildAllIndiaPaper.js'

vi.mock('../services/emailService.js', async (orig) => (await import('./mailbox.js')).mailMock(orig))

const realAggregate = Question.aggregate.bind(Question)
beforeAll(async () => {
  await connectTestDb()
  vi.spyOn(Question, 'aggregate').mockImplementation(async (pipeline) => {
    const [match, sample] = pipeline
    if (!match?.$match || !sample?.$sample) return realAggregate(pipeline)
    const docs = await Question.find(match.$match).lean()
    return docs.sort(() => Math.random() - 0.5).slice(0, sample.$sample.size)
  })
})
afterAll(disconnectTestDb)
beforeEach(async () => {
  await User.deleteMany({}); await Question.deleteMany({}); await TestAttempt.deleteMany({}); await AllIndiaMock.deleteMany({})
})

const CH = { Mathematics: 'Definite Integrals', Physics: 'Kinematics', Chemistry: 'Equilibrium', Biology: 'Evolution' }
const seedBank = (exam, subjects, n, over = {}) => Question.insertMany(subjects.flatMap((subject) =>
  Array.from({ length: n }, (_, i) => ({
    examMode: exam, subject, chapter: CH[subject], difficulty: 'tough',
    questionText: `${exam} ${subject} tough concept question ${i}?`, options: ['alpha', 'beta', 'gamma', 'delta'],
    correctIndex: i % 4, explanation: 'Because.', ...over,
  }))))
const quiet = () => {}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aim-'))

describe('All-India paper mix + checks', () => {
  it('JEE: 75 Q, 75–80% PYQs, rest tough bank, NTA numericals, 0 failures', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    await Question.insertMany([{ examMode: 'JEE', subject: 'Physics', chapter: 'Kinematics', difficulty: 'easy', questionText: 'Easy one?', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'x' }])
    const p = await buildVerifiedPaper('JEE')
    expect(p.error).toBeUndefined()
    const m = mixOf(p.questions)
    expect(m.total).toBe(75)
    expect(m.pyqPct).toBeGreaterThanOrEqual(75); expect(m.pyqPct).toBeLessThanOrEqual(80)
    expect(p.questions.filter((q) => q.source === 'bank').every((q) => q.difficulty === 'tough')).toBe(true)
    for (const s of ['Mathematics', 'Physics', 'Chemistry']) {
      const qs = p.questions.filter((q) => q.subject === s)
      expect(qs).toHaveLength(25)
      expect(qs.filter((q) => q.type === 'numeric')).toHaveLength(5)
    }
    expect(p.verification.failures).toHaveLength(0)
  })

  it('NEET: 180 Q, 75–80% PYQs, every subject has tough bank questions', async () => {
    await seedBank('NEET', ['Physics', 'Chemistry', 'Biology'], 25)
    const p = await buildVerifiedPaper('NEET')
    expect(p.error).toBeUndefined()
    const m = mixOf(p.questions)
    expect(m.total).toBe(180)
    expect(m.pyqPct).toBeGreaterThanOrEqual(75); expect(m.pyqPct).toBeLessThanOrEqual(80)
    const pyqs = Object.values(ALL_INDIA_MIX.NEET).reduce((s, v) => s + v.mcq, 0)
    expect(m.pyq).toBe(pyqs)
  })

  it('not enough TOUGH bank questions → no paper (never falls back to easy ones)', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12, { difficulty: 'moderate' })
    const p = await buildVerifiedPaper('JEE')
    expect(p.error).toMatch(/not enough/)
  })

  it('never reuses PYQs from earlier All-India papers', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    const first = await buildVerifiedPaper('JEE')
    const usedRefs = new Set(first.questions.map((q) => q.pyqRef).filter(Boolean))
    const second = await buildVerifiedPaper('JEE', { usedRefs })
    expect(second.questions.filter((q) => usedRefs.has(q.pyqRef))).toHaveLength(0)
  })

  it('verifier flags wrong NTA key, reused PYQ, easy/duplicate bank Q, numericals not recomputed', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    const { questions } = await buildVerifiedPaper('JEE')
    const pyq = questions.find((q) => q.source === 'pyq' && q.type === 'mcq')
    const bank = questions.find((q) => q.source === 'bank')
    const bad = [
      { ...pyq, correctIndex: (pyq.correctIndex + 1) % 4 },
      { ...bank, difficulty: 'easy', questionId: 'x1' },
      { ...bank, questionId: 'x2', options: ['5 m', '6 m', '7 m', '8 m'], correctIndex: 0, questionText: 'numeric?' },
      { ...bank, questionId: 'x2', questionText: 'dupe id?' },
    ]
    const v = verifyPaper(bad, 'JEE', { usedRefs: new Set([pyq.pyqRef]), computed: new Map([['x2', 'not_computed']]) })
    const probs = v.rows.map((r) => r.problems.join('; '))
    expect(probs[0]).toMatch(/NTA key/); expect(probs[0]).toMatch(/earlier All-India/)
    expect(probs[1]).toMatch(/not tough/)
    expect(probs[2]).toMatch(/not recomputed in code/)
    expect(probs[3]).toMatch(/duplicate question/)
  })

  it('a failed question is swapped and the paper re-checked to 0 failures', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12, { options: ['1 m', '2 m', '3 m', '4 m'] })
    let calls = 0
    const computedCheck = async (qs) => { calls++; return new Map(qs.map((q, i) => [String(q.questionId), calls === 1 && i === qs.findIndex((x) => x.source === 'bank') ? 'mismatch' : 'ok'])) }
    const p = await buildVerifiedPaper('JEE', { computedCheck })
    expect(p.error).toBeUndefined()
    expect(p.swapped.length).toBe(1)
    expect(p.swapped[0].problems.join()).toMatch(/recomputed/)
    expect(p.rounds).toBe(2)
  })
})

describe('scripts/buildAllIndiaPaper.js', () => {
  const now = new Date('2026-12-12T10:00:00Z')
  it('args: Sunday only, exam JEE|NEET, dry run by default', () => {
    expect(parseArgs(['--week', '2026-12-13', '--exam', 'jee'])).toMatchObject({ exam: 'JEE', yes: false, practice: false })
    expect(() => parseArgs(['--week', '2026-12-12', '--exam', 'JEE'])).toThrow(/Sunday/)
  })

  it('dry run writes the report but saves nothing; --yes saves', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    const dry = await run({ week: '2026-12-13', exam: 'JEE', yes: false }, { computedCheck: null, now, log: quiet, reportDir: tmp })
    expect(dry.dryRun).toBe(true)
    expect(await AllIndiaMock.countDocuments()).toBe(0)
    expect(fs.readFileSync(path.join(tmp, 'allindia-report-2026-12-13-jee.md'), 'utf-8')).toMatch(/failures now: 0/)
    const r = await run({ week: '2026-12-13', exam: 'JEE', yes: true }, { computedCheck: null, now, log: quiet, reportDir: tmp })
    expect(r.saved.questions).toHaveLength(75)
  })

  it('a week that already has sittings is never touched', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    const { saved } = await run({ week: '2026-12-13', exam: 'JEE', yes: true }, { computedCheck: null, now, log: quiet, reportDir: tmp })
    const { student } = await signedInClient({ examMode: 'JEE' })
    await TestAttempt.create({ userId: student.id ?? student._id, examMode: 'JEE', subject: 'All Subjects', chapter: 'x', mode: 'test', allIndiaMockId: saved._id, maxMarks: 300, durationMinutes: 180, questions: [], totalQuestions: 0, status: 'in-progress' })
    const r = await run({ week: '2026-12-13', exam: 'JEE', yes: true }, { computedCheck: null, now, log: quiet, reportDir: tmp })
    expect(r.skipped).toBe(true)
    expect(String((await AllIndiaMock.findOne({ weekKey: '2026-12-13' }))._id)).toBe(String(saved._id))
  })

  it('missed week → practice paper (no rank list); refused without --practice', async () => {
    await seedBank('JEE', ['Mathematics', 'Physics', 'Chemistry'], 12)
    expect((await run({ week: '2026-12-06', exam: 'JEE', yes: true }, { computedCheck: null, now, log: quiet, reportDir: tmp })).refused).toBe(true)
    const r = await run({ week: '2026-12-06', exam: 'JEE', practice: true, yes: true }, { computedCheck: null, now, log: quiet, reportDir: tmp })
    expect(r.saved.practiceOnly).toBe(true)

    const { c } = await signedInClient({ examMode: 'JEE' })
    const list = await c.get('/api/all-india')
    expect(list.body.practice.map((p) => p.weekKey)).toContain('2026-12-06')
    const start = await c.post(`/api/all-india/${r.saved._id}/start`)
    expect(start.body.practice).toBe(true)
    const att = await TestAttempt.findById(start.body.attemptId).lean()
    expect(att.allIndiaMockId ?? null).toBeNull()
  })
})
