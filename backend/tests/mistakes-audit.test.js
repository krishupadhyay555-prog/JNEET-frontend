// Mistake Notebook audit (12 Dec 2026): every wrong answer lands once,
// nothing is lost when the student never comes back, undo restores the
// exact old state, and the list filters by chapter + source.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'

vi.mock('../services/emailService.js', async (orig) => (await import('./mailbox.js')).mailMock(orig))

import mongoose from 'mongoose'
import { connectTestDb, disconnectTestDb, signedInClient } from './helpers.js'
import { clearMailbox } from './mailbox.js'
import User from '../models/User.js'
import Question from '../models/Question.js'
import TestAttempt from '../models/TestAttempt.js'
import MistakeEntry from '../models/MistakeEntry.js'
import AllIndiaMock from '../models/AllIndiaMock.js'

const realAggregate = Question.aggregate.bind(Question)
beforeAll(async () => {
  await connectTestDb()
  vi.spyOn(Question, 'aggregate').mockImplementation(async (pipeline) => {
    const [match, sample] = pipeline
    if (!match?.$match || !sample?.$sample) return realAggregate(pipeline)
    const docs = await Question.find(match.$match).lean()
    return docs.slice(0, sample.$sample.size)
  })
})
afterAll(disconnectTestDb)
beforeEach(async () => {
  await Promise.all([User, Question, TestAttempt, MistakeEntry, AllIndiaMock].map((m) => m.deleteMany({})))
  clearMailbox()
})

const q = (n, chapter = 'Kinematics') => ({ examMode: 'JEE', subject: 'Physics', chapter, difficulty: 'easy',
  questionText: `Q${n}?`, options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: `Because ${n}` })
const pro = (email) => User.updateOne({ email }, { $set: { plan: 'pro', planExpiresAt: null } })
const wrongOf = (x) => (x.correctIndex + 1) % 4

async function revisionAttempt(c, n = 3) {
  const st = await c.post('/api/test/start').send({ subject: 'Physics', chapter: 'Kinematics', easy: n })
  expect(st.status).toBe(200)
  return TestAttempt.findById(st.body.attemptId).lean()
}

function closedAllIndiaAttempt(userId, examMode = 'JEE') {
  const now = Date.now()
  const qs = [0, 1, 2].map((i) => ({ questionId: new mongoose.Types.ObjectId(), subject: 'Physics', chapter: 'Optics',
    type: 'mcq', questionText: `AI${i}`, options: ['a', 'b', 'c', 'd'], correctIndex: 2, explanation: `E${i}` }))
  return AllIndiaMock.create({ examMode, weekKey: '2026-12-06', title: 'All-India', opensAt: new Date(now - 9e6),
    lastStartAt: new Date(now - 7e6), closesAt: new Date(now - 1000), durationMinutes: 180, maxMarks: 300, questions: qs })
    .then((mock) => TestAttempt.create({ userId, examMode, subject: 'All Subjects', chapter: mock.title, mode: 'test',
      allIndiaMockId: mock._id, totalQuestions: 3, status: 'submitted', submittedAt: new Date(now - 5e6),
      questions: qs.map((x, i) => ({ ...x, selectedIndex: i === 0 ? 2 : i === 1 ? 0 : null })) }))
}

describe('Mistake Notebook audit', () => {
  it('All-India mistakes land after the mock closes even if the result page is never opened', async () => {
    const { c, body, student } = await signedInClient({ examMode: 'JEE' })
    const uid = student?.id ?? (await User.findOne({ email: body.email }).lean())._id
    const att = await closedAllIndiaAttempt(uid)
    expect(att.mistakesLogged).toBe(false)
    const sum = await c.get('/api/mistakes/summary')
    // Q1 wrong + Q2 skipped (full test) → 2; Q0 right → not added.
    expect(sum.body.open).toBe(2)
    await c.get('/api/mistakes/summary')
    expect(await MistakeEntry.countDocuments()).toBe(2)          // no duplicates on the 2nd read
  })

  it('an All-India mock that is still open is NOT copied early', async () => {
    const { c, body } = await signedInClient({ examMode: 'JEE' })
    const uid = (await User.findOne({ email: body.email }).lean())._id
    const att = await closedAllIndiaAttempt(uid)
    await AllIndiaMock.updateOne({ _id: att.allIndiaMockId }, { $set: { closesAt: new Date(Date.now() + 3600e3) } })
    expect((await c.get('/api/mistakes/summary')).body.open).toBe(0)
  })

  it('Revision: a wrong answer is saved at once, even if the session is never submitted', async () => {
    const { c } = await signedInClient({ examMode: 'JEE' })
    await Question.insertMany([q(1), q(2), q(3)])
    const att = await revisionAttempt(c)
    const [a] = att.questions
    const r = await c.post(`/api/test/${att._id}/answer`).send({ questionId: String(a.questionId), selectedIndex: wrongOf(a) })
    expect(r.body.isCorrect).toBe(false)
    const m = await MistakeEntry.findOne().lean()
    expect(m).toMatchObject({ reason: 'wrong', wrongCount: 1, chapter: 'Kinematics' })
    expect(m.q.correctIndex).toBe(a.correctIndex)
    expect(m.q.explanation).toBe(a.explanation)
  })

  it('Revision: answered wrong in /answer, then submitted → one entry, counted once', async () => {
    const { c } = await signedInClient({ examMode: 'JEE' })
    await Question.insertMany([q(1), q(2), q(3)])
    const att = await revisionAttempt(c)
    const [a, b] = att.questions
    await c.post(`/api/test/${att._id}/answer`).send({ questionId: String(a.questionId), selectedIndex: wrongOf(a) })
    const sub = await c.post(`/api/test/${att._id}/submit`).send({ answers: [
      { questionId: String(a.questionId), selectedIndex: wrongOf(a) }, { questionId: String(b.questionId), selectedIndex: wrongOf(b) }] })
    expect(sub.status).toBe(200)
    const rows = await MistakeEntry.find().lean()
    expect(rows).toHaveLength(2)
    expect(rows.every((r) => r.wrongCount === 1)).toBe(true)
  })

  it('the same question wrong in two tests → one entry, wrongCount 2', async () => {
    const { c } = await signedInClient({ examMode: 'JEE' })
    await Question.insertMany([q(1)])
    for (let i = 0; i < 2; i += 1) {
      const att = await revisionAttempt(c, 1)
      const [a] = att.questions
      await c.post(`/api/test/${att._id}/submit`).send({ answers: [{ questionId: String(a.questionId), selectedIndex: wrongOf(a) }] })
    }
    const rows = await MistakeEntry.find().lean()
    expect(rows).toHaveLength(1)
    expect(rows[0].wrongCount).toBe(2)
  })

  it('un-mark "fixed" restores exactly the old state', async () => {
    const { c, body } = await signedInClient({ examMode: 'JEE' })
    await pro(body.email)
    await Question.insertMany([q(1)])
    const att = await revisionAttempt(c, 1)
    const [a] = att.questions
    await c.post(`/api/test/${att._id}/answer`).send({ questionId: String(a.questionId), selectedIndex: wrongOf(a) })
    const before = await MistakeEntry.findOne().lean()
    expect((await c.post(`/api/mistakes/${before._id}/master`)).status).toBe(200)
    expect((await MistakeEntry.findById(before._id).lean()).resolvedAt).not.toBeNull()
    const un = await c.post(`/api/mistakes/${before._id}/unmaster`)
    expect(un.status).toBe(200)
    expect(un.body.mistake.resolvedAt).toBeNull()
    const after = await MistakeEntry.findById(before._id).lean()
    for (const k of ['resolvedAt', 'streak', 'stage', 'wrongCount', 'skipCount', 'reason', 'nextReviewAt', 'lastReviewedAt']) {
      expect(after[k], k).toEqual(before[k])
    }
  })

  it('un-mark is owner-only and Pro-only', async () => {
    const owner = await signedInClient({ examMode: 'JEE' })
    const other = await signedInClient({ examMode: 'JEE' })
    await pro(owner.body.email); await pro(other.body.email)
    const uid = (await User.findOne({ email: owner.body.email }).lean())._id
    const m = await MistakeEntry.create({ userId: uid, examMode: 'JEE', key: 'bank:x', subject: 'Physics', chapter: 'X',
      q: { correctIndex: 0 }, nextReviewAt: new Date(), resolvedAt: new Date() })
    expect((await other.c.post(`/api/mistakes/${m._id}/unmaster`)).status).toBe(404)
    await User.updateOne({ email: owner.body.email }, { $set: { plan: 'free' } })
    expect((await owner.c.post(`/api/mistakes/${m._id}/unmaster`)).status).toBe(403)
  })

  it('list filters by chapter and by source (PYQ / bank); the counts per filter are right', async () => {
    const { c, body } = await signedInClient({ examMode: 'JEE' })
    await pro(body.email)
    const uid = (await User.findOne({ email: body.email }).lean())._id
    const base = { userId: uid, examMode: 'JEE', subject: 'Physics', q: { correctIndex: 0 }, nextReviewAt: new Date(Date.now() - 1000) }
    await MistakeEntry.insertMany([
      { ...base, key: 'bank:1', chapter: 'Optics' }, { ...base, key: 'pyq:jee-2025#1', chapter: 'Optics' },
      { ...base, key: 'pyq:jee-2025#2', chapter: 'Kinematics' }, { ...base, key: 'bank:2', chapter: 'Kinematics', subject: 'Chemistry' },
    ])
    const get = async (qs) => (await c.get(`/api/mistakes?status=open&${qs}`)).body.items.length
    expect(await get('chapter=Optics')).toBe(2)
    expect(await get('source=pyq')).toBe(2)
    expect(await get('source=bank')).toBe(2)
    expect(await get('source=pyq&chapter=Optics')).toBe(1)
    expect(await get('subject=Physics&source=bank')).toBe(1)
    expect(await get('source=nonsense')).toBe(4)                 // unknown filter ignored, not an error
    const ch = await c.get('/api/mistakes/chapters?status=open&subject=Physics')
    expect(ch.body.chapters).toEqual([{ chapter: 'Optics', n: 2 }, { chapter: 'Kinematics', n: 1 }])
  })

  it('a stale All-India entry never overwrites a newer state from another source', async () => {
    // closedAllIndia backfill must be idempotent: mistakesLogged set → not copied again.
    const { c, body } = await signedInClient({ examMode: 'JEE' })
    const uid = (await User.findOne({ email: body.email }).lean())._id
    await closedAllIndiaAttempt(uid)
    await c.get('/api/mistakes/summary')
    const m = await MistakeEntry.findOne({ reason: 'wrong' })
    m.resolvedAt = new Date(); await m.save()
    await c.get('/api/mistakes/summary')
    expect((await MistakeEntry.findById(m._id).lean()).resolvedAt).not.toBeNull()
  })
})

describe('audit 21 Dec 2026 — NEET and JEE notebooks stay separate', () => {
  it('summary and list only show the current exam', async () => {
    const { c, body } = await signedInClient({ examMode: 'NEET' })
    const u = await User.findOne({ email: body.email })
    const base = { userId: u._id, chapter: 'X', q: {}, wrongCount: 1, nextReviewAt: new Date(Date.now() - 1000) }
    await MistakeEntry.create([{ ...base, examMode: 'NEET', key: 'bank:n1', subject: 'Biology' }, { ...base, examMode: 'JEE', key: 'bank:j1', subject: 'Mathematics' }])
    const sum = (await c.get('/api/mistakes/summary')).body
    expect(sum.open).toBe(1)
    const list = (await c.get('/api/mistakes?status=due')).body
    expect(JSON.stringify(list)).not.toContain('Mathematics')
  })
})
