// ============================================================
//  JNEET+ AI — services/allIndiaMock.js
//  Weekly All-India Mock: every Sunday 08:00–23:59 IST, one paper per
//  exam (JEE Main / NEET UG), same questions for everyone, then a rank
//  list. The paper is made the first time anyone asks for that week
//  (no cron job needed) and stored, so every sitting is identical.
//  Paper (founder, 12 Dec 2026): 75–80% real PYQs (NTA images + NTA's
//  final key) + 20–25% of our TOUGHEST bank questions (tough only, no
//  easier fallback), spread per subject like the real paper; PYQs used
//  in earlier All-India papers avoided. Every question is checked by
//  services/allIndiaVerify.js and swapped until 0 failures.
//  Rank list: marks (high → low), then time taken (short → long). Names
//  are never shown — each student is a code like #K7Q2 (most students
//  are under 18; founder 19 Nov: no names, no prizes for now).
// ============================================================

import crypto from "crypto";
import AllIndiaMock from "../models/AllIndiaMock.js";
import TestAttempt from "../models/TestAttempt.js";
import User from "../models/User.js";
import { env } from "../config/env.js";
import Question from "../models/Question.js";
import { buildFullPaper, bankSnapshot, sampleUnique } from "../controllers/testController.js";
import { samplePyq, pyqSnapshot } from "./pyqPool.js";
import { verifyPaper } from "./allIndiaVerify.js";

const IST_MS = 330 * 60 * 1000;            // India has no daylight saving
const OPEN_HOUR_IST = 8;                    // 08:00 IST Sunday
const GRACE_MS = 10 * 60 * 1000;            // late submit (network) still counts within 10 min

// PYQs per subject; the rest of each subject is tough bank MCQs.
//   JEE 75 Q: per subject 14 MCQ + 5 numerical PYQs (= all 5 numericals, as
//             NTA) + 6 tough bank MCQs → 57 PYQ = 76%.
//   NEET 180 Q: 35 + 35 + 70 PYQs, 10 + 10 + 20 tough bank → 140 = 77.8%.
export const ALL_INDIA_MIX = {
  JEE:  {
    Mathematics: { mcq: 14, numeric: 5 },
    Physics:     { mcq: 14, numeric: 5 },
    Chemistry:   { mcq: 14, numeric: 5 },
  },
  NEET: { Physics: { mcq: 35 }, Chemistry: { mcq: 35 }, Biology: { mcq: 70 } },
};
const PAPER_SIZE = { JEE: 75, NEET: 180 };   // NTA sizes (testController FULL_TEST_CONFIG)
const TOUGH = { difficulty: "tough" };
const MAX_ROUNDS = 25;

const EXAM_TITLE = { JEE: "JEE Main", NEET: "NEET UG" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// The Sunday (IST calendar date) whose mock is "current" at `now`: today if it is
// Sunday and that mock has not closed yet, otherwise the next Sunday.
export function currentWeekKey(now = new Date()) {
  const ist = new Date(now.getTime() + IST_MS);
  const day = ist.getUTCDay();               // 0 = Sunday
  const ahead = (7 - day) % 7;
  const sunday = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + ahead));
  return sunday.toISOString().slice(0, 10);
}

export function previousWeekKey(weekKey) {
  const d = new Date(`${weekKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 7);
  return d.toISOString().slice(0, 10);
}

export function windowFor(weekKey, durationMinutes) {
  const midnightIstAsUtc = new Date(`${weekKey}T00:00:00Z`).getTime() - IST_MS;
  const opensAt = new Date(midnightIstAsUtc + OPEN_HOUR_IST * 3600 * 1000);
  const closesAt = new Date(midnightIstAsUtc + 24 * 3600 * 1000 - 1000);   // 23:59:59 IST
  const lastStartAt = new Date(closesAt.getTime() - durationMinutes * 60 * 1000);
  return { opensAt, closesAt, lastStartAt };
}

function prettyDate(weekKey) {
  const [y, m, d] = weekKey.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// Practice past paper: a --practice paper, or any mock after it closed
// (+ late-submit grace). Practice attempts never touch the rank list.
export function isPracticePaper(mock, now = new Date()) {
  return Boolean(mock.practiceOnly) || now.getTime() > new Date(mock.closesAt).getTime() + GRACE_MS;
}
export const practiceFilter = (examMode, now = new Date()) => ({
  examMode, $or: [{ practiceOnly: true }, { closesAt: { $lt: new Date(now.getTime() - GRACE_MS) } }],
});

export function statusOf(mock, now = new Date()) {
  if (now < mock.opensAt) return "upcoming";
  if (now <= mock.lastStartAt) return "open";
  if (now <= mock.closesAt) return "closing";      // no new starts; running sittings finish
  return "closed";
}

// PYQ refs already used by earlier All-India papers of this exam.
export async function usedPyqRefs(examMode, exceptWeekKey = null) {
  const earlier = await AllIndiaMock.find({ examMode, ...(exceptWeekKey ? { weekKey: { $ne: exceptWeekKey } } : {}) }).select("pyqRefs").lean();
  return new Set(earlier.flatMap((m) => m.pyqRefs ?? []));
}

// One replacement for a failed question: same source, subject and type.
async function replacement(examMode, q, paper, usedRefs) {
  if (q.source === "pyq") {
    const taken = new Set([...usedRefs, ...paper.map((x) => x.pyqRef).filter(Boolean)]);
    const [p] = samplePyq(examMode, q.subject, q.type === "numeric" ? "numeric" : "mcq", 1, taken);
    return p && !taken.has(p.ref) ? pyqSnapshot(p) : null;
  }
  const ids = paper.filter((x) => x.source !== "pyq").map((x) => x.questionId);
  const [b] = await sampleUnique({ examMode, subject: q.subject, ...TOUGH }, 1, ids);
  if (!b || ids.some((id) => String(id) === String(b._id))) return null;
  const full = await Question.findById(b._id).lean();
  return full ? bankSnapshot(full) : null;
}

// Builds a paper and checks every question; a failed one is swapped and the
// whole paper re-checked until 0 failures (or MAX_ROUNDS → null).
// `computedCheck(questions)` → Map(questionId → "ok"|"mismatch"|"not_computed")
// re-computes bank numericals in code (the laptop script passes it).
export async function buildVerifiedPaper(examMode, { usedRefs = new Set(), computedCheck = null, imageRoot } = {}) {
  const paper = await buildFullPaper(examMode, { mix: ALL_INDIA_MIX[examMode], avoid: usedRefs, bankFilter: TOUGH, bankStrict: true });
  if (paper.shortfall) return { error: `not enough questions: ${paper.shortfall}` };
  const questions = paper.questions;
  if (questions.length !== PAPER_SIZE[examMode]) return { error: `paper has ${questions.length} questions, needs ${PAPER_SIZE[examMode]} (duplicates in the pool)` };
  const swapped = [];
  let verification;
  let rounds = 0;
  while (rounds < MAX_ROUNDS) {
    rounds++;
    const computed = computedCheck ? await computedCheck(questions) : null;
    verification = verifyPaper(questions, examMode, { usedRefs, computed, imageRoot });
    if (verification.failures.length === 0) break;
    for (const f of verification.failures) {
      const old = questions[f.index];
      swapped.push({ subject: old.subject, ref: old.pyqRef ?? String(old.questionId), problems: f.problems });
      const next = await replacement(examMode, old, questions, usedRefs);
      if (!next) return { error: `no clean replacement left for ${old.subject} ${old.source} (${f.problems.join("; ")})`, swapped, verification };
      questions[f.index] = next;
    }
  }
  if (verification.failures.length) return { error: `still ${verification.failures.length} failures after ${rounds} rounds`, swapped, verification };
  return { questions, maxMarks: paper.maxMarks, durationMinutes: paper.durationMinutes, rounds, swapped, verification };
}

export function mockDoc(examMode, weekKey, paper, { practiceOnly = false } = {}) {
  const { opensAt, closesAt, lastStartAt } = windowFor(weekKey, paper.durationMinutes);
  return {
    examMode, weekKey,
    title: `${EXAM_TITLE[examMode]} All-India Mock · ${prettyDate(weekKey)}${practiceOnly ? " (practice paper)" : ""}`,
    opensAt, closesAt, lastStartAt,
    durationMinutes: paper.durationMinutes,
    maxMarks: paper.maxMarks,
    questions: paper.questions,
    pyqRefs: paper.questions.map((q) => q.pyqRef).filter(Boolean),
    practiceOnly,
  };
}

// Finds or makes the mock for `weekKey`. Making it twice at once is safe:
// the unique (examMode, weekKey) index keeps one, the loser re-reads it.
// (The founder normally pre-builds it with scripts/buildAllIndiaPaper.js,
// which also re-computes bank numericals in code.)
export async function getOrCreateMock(examMode, weekKey) {
  const found = await AllIndiaMock.findOne({ examMode, weekKey });
  if (found) return found;

  const paper = await buildVerifiedPaper(examMode, { usedRefs: await usedPyqRefs(examMode) });
  if (paper.error) {
    console.error(`[all-india] ${examMode} ${weekKey}: ${paper.error}`);
    return null;
  }
  try {
    return await AllIndiaMock.create(mockDoc(examMode, weekKey, paper));
  } catch (err) {
    if (err?.code === 11000) return AllIndiaMock.findOne({ examMode, weekKey });
    throw err;
  }
}

export function studentCode(mockId, userId) {
  const h = crypto.createHash("sha256").update(`${mockId}:${userId}`).digest("hex");
  return `#${parseInt(h.slice(0, 8), 16).toString(36).toUpperCase().padStart(4, "0").slice(-4)}`;
}

// Sittings that count: submitted within the time limit (+ 10 min grace).
// Cached per mock (30 s while open, 10 min once closed) so a thousand
// students opening the leaderboard after close don't each load every sitting.
const sittingsCache = new Map(); // mockId → { at, ttl, rows }
export function _resetLeaderboardCache() { sittingsCache.clear(); }
async function countedSittings(mock, now = new Date()) {
  const key = String(mock._id);
  const hit = sittingsCache.get(key);
  // A cheap indexed count tells us if anyone submitted since: then reload.
  const submitted = await TestAttempt.countDocuments({ allIndiaMockId: mock._id, status: "submitted" });
  if (hit && hit.submitted === submitted && now.getTime() - hit.at < hit.ttl) return hit.rows;
  const rows = await loadSittings(mock);
  const ttl = now > mock.closesAt ? 10 * 60 * 1000 : 30 * 1000;
  sittingsCache.set(key, { at: now.getTime(), ttl, rows, submitted });
  if (sittingsCache.size > 20) sittingsCache.delete(sittingsCache.keys().next().value);
  return rows;
}
async function loadSittings(mock) {
  // Admin accounts (incl. plan preview) never appear on the rank list.
  const admins = env.ADMIN_EMAIL_SET.size ? await User.find({ email: { $in: [...env.ADMIN_EMAIL_SET] } }).select("_id").lean() : [];
  const rows = await TestAttempt.find({ allIndiaMockId: mock._id, status: "submitted", ...(admins.length ? { userId: { $nin: admins.map((a) => a._id) } } : {}) })
    .select("userId marksObtained startedAt submittedAt scoredFromAutosave").lean();
  const limit = mock.durationMinutes * 60 * 1000 + GRACE_MS;
  return rows
    // Late submits were scored from autosave (answers saved before the
    // deadline) — they count, with time capped at the full duration.
    .filter((r) => r.submittedAt && (r.scoredFromAutosave || (r.submittedAt - r.startedAt <= limit && r.submittedAt <= mock.closesAt.getTime() + GRACE_MS)))
    .map((r) => ({
      userId: String(r.userId),
      marks: r.marksObtained ?? 0,
      ms: Math.min(Math.max(0, r.submittedAt - r.startedAt), mock.durationMinutes * 60 * 1000),
    }))
    .sort((a, b) => b.marks - a.marks || a.ms - b.ms);
}

export async function leaderboard(mock, userId, now = new Date()) {
  const rows = await countedSittings(mock, now);
  const n = rows.length;
  const top = rows.slice(0, 10).map((r, i) => ({
    rank: i + 1,
    code: studentCode(mock._id, r.userId),
    marks: r.marks,
    minutes: Math.round(r.ms / 60000),
    you: r.userId === String(userId),
  }));
  const myIndex = rows.findIndex((r) => r.userId === String(userId));
  let me = null;
  if (myIndex >= 0) {
    const mine = rows[myIndex];
    const atOrBelow = rows.filter((r) => r.marks <= mine.marks).length;
    me = {
      rank: myIndex + 1,
      code: studentCode(mock._id, userId),
      marks: mine.marks,
      minutes: Math.round(mine.ms / 60000),
      // NTA's way: share of candidates who scored the same or less, × 100
      percentile: Math.round((atOrBelow / n) * 100 * 100) / 100,
    };
  }
  const avg = n ? Math.round((rows.reduce((s, r) => s + r.marks, 0) / n) * 10) / 10 : null;
  return {
    final: statusOf(mock, now) === "closed",
    participants: n,
    topperMarks: n ? rows[0].marks : null,
    averageMarks: avg,
    maxMarks: mock.maxMarks,
    me,
    top,
  };
}

export async function summary(mock, userId, now = new Date()) {
  if (!mock) return null;
  const mine = await TestAttempt.findOne({ allIndiaMockId: mock._id, userId })
    .select("status marksObtained").lean();
  const participants = await TestAttempt.countDocuments({ allIndiaMockId: mock._id, status: "submitted" });
  return {
    id: mock._id,
    title: mock.title,
    examMode: mock.examMode,
    weekKey: mock.weekKey,
    opensAt: mock.opensAt,
    lastStartAt: mock.lastStartAt,
    closesAt: mock.closesAt,
    durationMinutes: mock.durationMinutes,
    maxMarks: mock.maxMarks,
    totalQuestions: mock.questions.length,
    pyqCount: mock.questions.filter((q) => q.source === "pyq").length,
    status: mock.practiceOnly ? "practice" : statusOf(mock, now),
    practiceOnly: Boolean(mock.practiceOnly),
    participants,
    mine: mine ? { attemptId: mine._id, status: mine.status, marksObtained: mine.status === "submitted" ? mine.marksObtained : null } : null,
  };
}
