// Study profile (PR "STUDY-PROFILE"): pure code, study data only, ≤ ~400 tokens.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'

vi.mock('../services/emailService.js', async (orig) => (await import('./mailbox.js')).mailMock(orig))

import mongoose from 'mongoose'
import { connectTestDb, disconnectTestDb, signedInClient } from './helpers.js'
import User from '../models/User.js'
import Question from '../models/Question.js'
import TestAttempt from '../models/TestAttempt.js'
import MistakeEntry from '../models/MistakeEntry.js'
import AllIndiaMock from '../models/AllIndiaMock.js'
import StudyProfile from '../models/StudyProfile.js'
import {
  buildStudyProfile, profileText, getStudyProfile, estimateTokens, MAX_TEXT_CHARS, markStudyProfileStale,
} from '../services/studyProfile.js'
import { listOneShots } from '../services/oneshot.js'

beforeAll(connectTestDb)
afterAll(disconnectTestDb)
beforeEach(async () => {
  await Promise.all([User, Question, TestAttempt, MistakeEntry, AllIndiaMock, StudyProfile].map((m) => m.deleteMany({})))
})

const NOW = new Date('2026-12-01T06:00:00Z')
const DAY = 864e5
const oid = () => new mongoose.Types.ObjectId()

async function makeUser(over = {}) {
  return User.create({ name: 'Riya Sharma', email: 'riya.private@example.test', password: 'Zx9-Quartz-Lamp', examMode: 'JEE',
    isEmailVerified: true, isActive: true, dateOfBirth: new Date('2008-03-14'), targetExam: 'JEE_MAIN_2027', ...over })
}

// rows: [subject, chapter, right, wrong, skipped, secPerQ?]
function qs(rows) {
  const out = []
  for (const [subject, chapter, r, w, s, sec] of rows) {
    const base = { questionId: oid(), subject, chapter, type: 'mcq', questionText: 'q', options: ['a', 'b', 'c', 'd'], correctIndex: 1 }
    for (let i = 0; i < r; i++) out.push({ ...base, questionId: oid(), selectedIndex: 1, timeSpentSec: sec })
    for (let i = 0; i < w; i++) out.push({ ...base, questionId: oid(), selectedIndex: 2, timeSpentSec: sec })
    for (let i = 0; i < s; i++) out.push({ ...base, questionId: oid(), selectedIndex: null, timeSpentSec: sec })
  }
  return out
}
function attempt(user, { mode = 'revision', subject = 'Physics', chapter = 'Kinematics', rows, daysAgo = 1, allIndiaMockId, maxMarks } = {}) {
  const questions = qs(rows)
  const right = questions.filter((q) => q.selectedIndex === 1).length
  const wrong = questions.filter((q) => q.selectedIndex === 2).length
  return TestAttempt.create({
    userId: user._id, examMode: 'JEE', subject, chapter, mode, questions, totalQuestions: questions.length,
    correctCount: right, wrongCount: wrong, unattemptedCount: questions.length - right - wrong,
    marksObtained: right * 4 - wrong, maxMarks: maxMarks ?? (mode === 'test' ? questions.length * 4 : null),
    status: 'submitted', submittedAt: new Date(NOW.getTime() - daysAgo * DAY), allIndiaMockId,
  })
}
const mock = (closesAt) => AllIndiaMock.create({ examMode: 'JEE', weekKey: `w${Math.random()}`, title: 'JEE Main All-India Mock', opensAt: new Date(closesAt.getTime() - 16 * 36e5),
  lastStartAt: closesAt, closesAt, durationMinutes: 180, maxMarks: 300, questions: [] })

describe('buildStudyProfile', () => {
  it('counts every kind of study data with strict NTA marking (+4/−1/0)', async () => {
    const u = await makeUser()
    await attempt(u, { chapter: 'Kinematics', rows: [['Physics', 'Kinematics', 6, 0, 0]], daysAgo: 6 })
    await attempt(u, { chapter: 'Rotational Motion', rows: [['Physics', 'Rotational Motion', 2, 6, 1]], daysAgo: 5 })
    await attempt(u, { mode: 'test', subject: 'All Subjects', chapter: 'JEE Full Test', daysAgo: 4,
      rows: [['Physics', 'Rotational Motion', 1, 4, 0, 150], ['Chemistry', 'Electrochemistry', 3, 3, 2, 90], ['Mathematics', 'Matrices and Determinants', 6, 0, 1, 60]] })
    await attempt(u, { mode: 'test', subject: 'All Subjects', chapter: 'JEE Free Quick Mock', daysAgo: 3, rows: [['Mathematics', 'Matrices and Determinants', 5, 1, 0, 70]] })
    const closed = await mock(new Date(NOW.getTime() - DAY))
    await attempt(u, { mode: 'test', subject: 'All Subjects', chapter: 'All-India', allIndiaMockId: closed._id, daysAgo: 2, rows: [['Chemistry', 'Electrochemistry', 5, 1, 0, 80]] })
    await MistakeEntry.create([
      { userId: u._id, examMode: 'JEE', key: 'bank:1', subject: 'Physics', chapter: 'Rotational Motion', q: {}, wrongCount: 3, nextReviewAt: new Date(NOW.getTime() - DAY) },
      { userId: u._id, examMode: 'JEE', key: 'bank:2', subject: 'Physics', chapter: 'Rotational Motion', q: {}, wrongCount: 1, nextReviewAt: new Date(NOW.getTime() + DAY) },
      { userId: u._id, examMode: 'JEE', key: 'bank:3', subject: 'Chemistry', chapter: 'Electrochemistry', q: {}, wrongCount: 1, nextReviewAt: NOW, resolvedAt: NOW },
    ])

    const p = await buildStudyProfile(u, { now: NOW })
    expect(p.activity).toMatchObject({ practice: 2, fullMock: 1, freeMock: 1, allIndia: 1, attemptsCounted: 5, lastActiveDaysAgo: 2 })
    // overall: right 6+2+1+3+6+5+5 = 28, wrong 0+6+4+3+0+1+1 = 15, skipped 1+0+2+1 = 4
    expect(p.overall).toMatchObject({ right: 28, wrong: 15, skipped: 4, marks: 28 * 4 - 15, negativeLost: 15, accuracy: 65 })
    expect(p.weakest[0]).toMatchObject({ chapter: 'Rotational Motion', right: 3, wrong: 10, accuracy: 23 })
    expect(p.strongest.map((c) => c.chapter)).toContain('Matrices and Determinants')
    expect(p.lastMock).toMatchObject({ kind: 'allIndia', marks: 19, max: 24, negativeLost: 1 })
    expect(p.mocks.map((m) => m.marks)).toEqual([4 - 4 + 12 - 3 + 24, 19, 19])
    expect(p.trend.direction).toBe('improving')
    expect(p.mistakes).toMatchObject({ open: 2, due: 1, resolved: 1, repeat: [{ chapter: 'Rotational Motion', n: 1 }] })
    expect(p.exam).toMatchObject({ label: 'JEE Main 2027 (Session 1)', days: 50 })
    const syllabus = listOneShots('JEE')
    expect(p.syllabus.total).toBe(syllabus.length)
    expect(p.syllabus.notAttemptedCount).toBe(syllabus.length - syllabus.filter((c) => ['Kinematics', 'Rotational Motion', 'Electrochemistry', 'Matrices and Determinants'].includes(c.chapter)).length)
    expect(p.syllabus.notAttempted).not.toContain('Kinematics')
  })

  it('All-India Mock: hidden while it is open, counted once it closes', async () => {
    const u = await makeUser()
    const open = await mock(new Date(NOW.getTime() + 5 * 36e5))
    await attempt(u, { mode: 'test', subject: 'All Subjects', chapter: 'AIM', allIndiaMockId: open._id, rows: [['Physics', 'Optics Secret', 1, 9, 0]] })
    let p = await buildStudyProfile(u, { now: NOW })
    expect(p.activity.allIndia).toBe(0)
    expect(JSON.stringify(p)).not.toContain('Optics Secret"')        // no right/wrong from the open paper
    expect(p.weakest).toHaveLength(0)
    p = await buildStudyProfile(u, { now: new Date(NOW.getTime() + 6 * 36e5) })
    expect(p.activity.allIndia).toBe(1)
    expect(p.weakest[0].chapter).toBe('Optics Secret')
  })

  it('never contains name, email, DOB, IDs, device or payment data', async () => {
    const u = await makeUser({ signupDevice: 'device-fp-123', signupNet: 'net-hash-456', plan: 'elite' })
    await attempt(u, { rows: [['Physics', 'Kinematics', 3, 2, 1]] })
    await MistakeEntry.create({ userId: u._id, examMode: 'JEE', key: 'bank:9', subject: 'Physics', chapter: 'Kinematics', q: { questionText: 'x' }, nextReviewAt: NOW })
    const p = await buildStudyProfile(u, { now: NOW })
    const all = JSON.stringify(p) + profileText(p)
    for (const secret of ['Riya', 'Sharma', 'riya.private', '2008', '03-14', String(u._id), 'device-fp', 'net-hash', 'elite', 'razorpay']) {
      expect(all.toLowerCase()).not.toContain(secret.toLowerCase())
    }
  })
})

describe('profileText', () => {
  it('stays ≤ ~400 tokens even for a heavy user with long chapter names', async () => {
    const u = await makeUser()
    for (let i = 0; i < 40; i++) {
      await attempt(u, { mode: i % 4 ? 'revision' : 'test', subject: 'Physics', chapter: `C${i}`, daysAgo: 40 - i,
        rows: Array.from({ length: 6 }, (_, j) => ['Physics', `A Very Long Chapter Name Number ${i}-${j} With Extra Words`, j % 3, 3, 1, 100]) })
    }
    await MistakeEntry.create(Array.from({ length: 30 }, (_, i) => ({ userId: u._id, examMode: 'JEE', key: `bank:${i}`, subject: 'Physics',
      chapter: `A Very Long Chapter Name Number ${i}-0 With Extra Words`, q: {}, wrongCount: 4, nextReviewAt: NOW })))
    const text = profileText(await buildStudyProfile(u, { now: NOW }))
    expect(text.length).toBeLessThanOrEqual(MAX_TEXT_CHARS)
    expect(estimateTokens(text)).toBeLessThanOrEqual(400)
    expect(text).toMatch(/^STUDY PROFILE — JEE/)
    expect(text).toMatch(/Weakest chapters:/)
  })
  it('a brand-new student gets a short, honest profile', async () => {
    const u = await makeUser()
    const text = profileText(await buildStudyProfile(u, { now: NOW }))
    expect(text).toMatch(/No submitted practice or mocks yet/)
    expect(text).toMatch(/Exam: JEE Main 2027 \(Session 1\) in 50 days/)
    expect(text).toMatch(/Not attempted yet: \d+ of \d+ chapters/)
  })
})

describe('cache + updates', () => {
  it('caches, goes stale on an answer, rebuilds on the next read', async () => {
    const u = await makeUser()
    const a = await getStudyProfile(u, { now: NOW })
    const b = await getStudyProfile(u, { now: new Date(NOW.getTime() + 1000) })
    expect(b.builtAt.getTime()).toBe(a.builtAt.getTime())             // served from cache
    await attempt(u, { rows: [['Physics', 'Kinematics', 2, 2, 0]] })
    await markStudyProfileStale(u._id)
    const c = await getStudyProfile(u, { now: new Date(NOW.getTime() + 2000) })
    expect(c.data.overall.right).toBe(2)
    const d = await getStudyProfile(u, { now: new Date(NOW.getTime() + DAY) })   // new IST day → days-to-exam refreshed
    expect(d.data.exam.days).toBe(49)
  })

  it('a hidden open All-India sitting appears by itself once the mock closes', async () => {
    const u = await makeUser()
    const m = await mock(new Date(NOW.getTime() + 36e5))
    await attempt(u, { mode: 'test', chapter: 'AIM', subject: 'All Subjects', allIndiaMockId: m._id, rows: [['Physics', 'Kinematics', 1, 1, 0]] })
    expect((await getStudyProfile(u, { now: NOW })).data.activity.allIndia).toBe(0)
    expect((await getStudyProfile(u, { now: new Date(NOW.getTime() + 2 * 36e5) })).data.activity.allIndia).toBe(1)
  })

  it('is rebuilt right after a test submit (API), in the background', async () => {
    const s = await signedInClient({ examMode: 'JEE' })
    await Question.insertMany([1, 2, 3].map((n) => ({ examMode: 'JEE', subject: 'Physics', chapter: 'Kinematics', difficulty: 'easy',
      questionText: `Q${n}?`, options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: 'e' })))
    expect((await s.c.get('/api/user/study-profile')).body.profile.data.overall.right).toBe(0)
    const st = await s.c.post('/api/test/start').send({ subject: 'Physics', chapter: 'Kinematics', easy: 3 })
    const att = await TestAttempt.findById(st.body.attemptId).lean()
    await s.c.post(`/api/test/${att._id}/submit`).send({ answers: att.questions.map((q) => ({ questionId: String(q.questionId), selectedIndex: q.correctIndex })) })
    await vi.waitFor(async () => {
      const doc = await StudyProfile.findOne({}).lean()
      expect(doc.stale).toBe(false)
      expect(doc.data.overall.right).toBe(3)
    }, { timeout: 3000 })
  })
})

describe('Settings toggle "AI remembers my study progress"', () => {
  it('is on by default; off → nothing built and the cached profile is deleted; on again works', async () => {
    const s = await signedInClient({ examMode: 'JEE' })
    const me = await s.c.get('/api/auth/me')
    expect(me.body.student.aiMemory).toBe(true)
    const on = await s.c.get('/api/user/study-profile')
    expect(on.body).toMatchObject({ enabled: true })
    expect(on.body.profile.text).toMatch(/STUDY PROFILE/)
    expect(await StudyProfile.countDocuments()).toBe(1)

    const off = await s.c.patch('/api/user/preferences').send({ aiMemory: false })
    expect(off.status).toBe(200)
    expect(off.body.student.aiMemory).toBe(false)
    expect(await StudyProfile.countDocuments()).toBe(0)
    expect((await s.c.get('/api/user/study-profile')).body).toMatchObject({ enabled: false, profile: null })
    expect(await getStudyProfile({ ...(await User.findOne({ email: s.body.email }).lean()) })).toBeNull()
    expect(await StudyProfile.countDocuments()).toBe(0)

    expect((await s.c.patch('/api/user/preferences').send({ aiMemory: 'yes' })).status).toBe(400)
    await s.c.patch('/api/user/preferences').send({ aiMemory: true })
    expect((await s.c.get('/api/user/study-profile')).body.enabled).toBe(true)
  })

  it('is included in "Download my data"', async () => {
    const s = await signedInClient({ examMode: 'JEE' })
    await s.c.get('/api/user/study-profile')
    const r = await s.c.get('/api/user/export')
    const body = typeof r.body === 'object' && Object.keys(r.body).length ? r.body : JSON.parse(r.text)
    expect(JSON.stringify(body)).toContain('STUDY PROFILE')
  })
})
