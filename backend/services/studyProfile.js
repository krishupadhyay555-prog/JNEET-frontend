// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/studyProfile.js
//  A compact "study profile" of ONE student, built by plain code (no AI)
//  from all of their study data: chapter practice (Revision), full mocks,
//  All-India mocks (only after that mock has closed), the claimed free
//  mock, WMS, deep-analysis numbers (accuracy, time per question,
//  negatives), the Mistake Notebook, trend over time, weakest/strongest
//  chapters, syllabus not yet attempted and days to the exam.
//
//  It is the base for AI memory (chat), the analysis coach and the
//  verified-answer features. RULES:
//   • Study data only. No name, email, DOB, location, device, payment or
//     any ID is ever read into it (see the field lists below), so none
//     can reach the AI.
//   • Strict NTA marking: +4 right, −1 wrong (MCQ and numerical), 0 left.
//   • ≤ ~400 tokens of text (MAX_TEXT_CHARS); lists shrink until it fits.
//   • Cached per student (StudyProfile). Marked stale on every submit /
//     answer and rebuilt on the next read (or right after a submit);
//     also rebuilt once a day so "days to the exam" stays right.
//   • Off when the student turns off Settings → "AI remembers my study
//     progress" (User.aiMemory === false): nothing is built or kept.
// ─────────────────────────────────────────────────────────────
import mongoose from "mongoose";
import TestAttempt from "../models/TestAttempt.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import StudyProfile from "../models/StudyProfile.js";
import { listOneShots } from "./oneshot.js";
import { getTargetExamOption, getTargetExamOptions } from "../config/targetExams.js";
import { istDayKey } from "./ai/quota.js";

export const PROFILE_VERSION = 1;
export const RECENT_ATTEMPTS = 60;            // newest attempts that count (keeps it current + cheap)
export const MAX_TEXT_CHARS = 1600;           // ≈ 400 tokens (≈ 4 chars per token)
export const MIN_CHAPTER_ANSWERED = 4;        // need this many answered to call a chapter weak/strong
const DAY = 86_400_000;

export const MARKING = { right: 4, wrong: -1, skipped: 0 };   // NTA: NEET + JEE Main (both sections)

export const estimateTokens = (s) => Math.ceil(String(s || "").length / 4);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const answered = (q) => q.selectedIndex !== null && q.selectedIndex !== undefined;
const right = (q) => answered(q) && q.selectedIndex === q.correctIndex;

function kindOf(a) {
  if (a.allIndiaMockId) return "allIndia";
  if (a.mode === "test" && /Free Quick Mock$/.test(a.chapter)) return "freeMock";
  if (a.mode === "test") return "fullMock";
  return "practice";                                  // chapter Revision / recap / Mistake practice
}

function tally(questions) {
  const t = { questions: 0, right: 0, wrong: 0, skipped: 0, timeSec: 0, timed: 0 };
  for (const q of questions) {
    t.questions += 1;
    if (!answered(q)) t.skipped += 1;
    else if (right(q)) t.right += 1;
    else t.wrong += 1;
    if (Number.isFinite(q.timeSpentSec) && q.timeSpentSec > 0) { t.timeSec += q.timeSpentSec; t.timed += 1; }
  }
  return {
    questions: t.questions, right: t.right, wrong: t.wrong, skipped: t.skipped,
    marks: t.right * MARKING.right + t.wrong * MARKING.wrong,
    negativeLost: t.wrong * -MARKING.wrong,
    accuracy: pct(t.right, t.right + t.wrong),
    avgSec: t.timed ? Math.round(t.timeSec / t.timed) : null,
  };
}

const norm = (s) => String(s || "").trim().toLowerCase();

function examTarget(user, examMode, now) {
  const chosen = user?.targetExam ? getTargetExamOption(user.targetExam, examMode) : null;
  const upcoming = getTargetExamOptions()
    .filter((o) => o.examMode === examMode && o.date && new Date(o.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const t = chosen && new Date(chosen.date) > now ? chosen : upcoming[0];
  if (!t) return null;
  return { label: t.label, days: Math.max(0, Math.ceil((new Date(t.date) - now) / DAY)), tentative: Boolean(t.tentative) };
}

/**
 * Build the profile from the database. `user` needs only { _id|id,
 * examMode, targetExam } — nothing else of the user is read.
 */
export async function buildStudyProfile(user, { now = new Date() } = {}) {
  const userId = new mongoose.Types.ObjectId(String(user._id ?? user.id));
  const examMode = user.examMode;

  const raw = await TestAttempt.find({ userId, examMode, status: "submitted" })
    .sort({ submittedAt: -1 }).limit(RECENT_ATTEMPTS)
    .select("mode subject chapter allIndiaMockId submittedAt marksObtained maxMarks " +
      "questions.subject questions.chapter questions.selectedIndex questions.correctIndex questions.timeSpentSec questions.source")
    .lean();

  // All-India: hidden until that mock has CLOSED (would leak the key to friends still sitting it).
  const aiIds = raw.map((a) => a.allIndiaMockId).filter(Boolean);
  const openIds = aiIds.length
    ? new Set((await AllIndiaMock.find({ _id: { $in: aiIds }, closesAt: { $gt: now } }).select("_id").lean()).map((m) => String(m._id)))
    : new Set();
  const attempts = raw.filter((a) => !a.allIndiaMockId || !openIds.has(String(a.allIndiaMockId)));

  const counts = { practice: 0, fullMock: 0, allIndia: 0, freeMock: 0 };
  for (const a of attempts) counts[kindOf(a)] += 1;

  const allQs = attempts.flatMap((a) => a.questions ?? []);
  const overall = tally(allQs);
  const timedQs = attempts.filter((a) => a.mode === "test").flatMap((a) => a.questions ?? []);
  const timed = tally(timedQs);

  // Subjects + chapters
  const bySubject = new Map();
  const byChapter = new Map();
  for (const q of allQs) {
    if (!q.subject || !q.chapter) continue;
    (bySubject.get(q.subject) ?? bySubject.set(q.subject, []).get(q.subject)).push(q);
    const k = `${q.subject}\u0000${q.chapter}`;
    (byChapter.get(k) ?? byChapter.set(k, []).get(k)).push(q);
  }
  const subjects = [...bySubject].map(([subject, qs]) => ({ subject, ...tally(qs) })).sort((a, b) => a.subject.localeCompare(b.subject));
  const chapters = [...byChapter].map(([k, qs]) => {
    const [subject, chapter] = k.split("\u0000");
    return { subject, chapter, ...tally(qs) };
  });
  const judged = chapters.filter((c) => c.right + c.wrong >= MIN_CHAPTER_ANSWERED);
  const weakest = judged.filter((c) => c.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong || a.chapter.localeCompare(b.chapter)).slice(0, 5);
  const strongest = judged.filter((c) => c.accuracy >= 80 && !weakest.includes(c))
    .sort((a, b) => b.accuracy - a.accuracy || b.right - a.right || a.chapter.localeCompare(b.chapter)).slice(0, 3);

  // Mocks over time (full + All-India + free, oldest → newest)
  const mocks = attempts.filter((a) => a.mode === "test").sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));
  const mockRows = mocks.slice(-5).map((m) => {
    const t = tally(m.questions ?? []);
    return { kind: kindOf(m), date: istDayKey(new Date(m.submittedAt)), marks: t.marks, max: m.maxMarks ?? t.questions * MARKING.right, accuracy: t.accuracy };
  });
  let trend = null;
  if (mockRows.length >= 2) {
    const first = mockRows[0], last = mockRows.at(-1);
    const dPct = pct(last.marks, last.max) - pct(first.marks, first.max);
    trend = { mocks: mockRows.length, changePctPoints: dPct, direction: dPct >= 5 ? "improving" : dPct <= -5 ? "falling" : "steady" };
  }
  let lastMock = null;
  if (mocks.length) {
    const m = mocks.at(-1);
    const wrongBy = new Map();
    for (const q of m.questions ?? []) if (answered(q) && !right(q)) wrongBy.set(q.chapter, (wrongBy.get(q.chapter) ?? 0) + 1);
    lastMock = {
      ...mockRows.at(-1),
      negativeLost: tally(m.questions ?? []).negativeLost,
      mostWrong: [...wrongBy].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([chapter, wrong]) => ({ chapter, wrong })),
    };
  }

  // Mistake Notebook (open / due / resolved / repeat mistakes)
  const [mrow] = await MistakeEntry.aggregate([
    { $match: { userId, examMode } },
    { $facet: {
      open: [{ $match: { resolvedAt: null } }, { $group: { _id: null, n: { $sum: 1 }, due: { $sum: { $cond: [{ $lte: ["$nextReviewAt", now] }, 1, 0] } } } }],
      resolved: [{ $match: { resolvedAt: { $ne: null } } }, { $count: "n" }],
      repeat: [{ $match: { resolvedAt: null, wrongCount: { $gte: 2 } } }, { $group: { _id: "$chapter", n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 3 }],
      byChapter: [{ $match: { resolvedAt: null } }, { $group: { _id: "$chapter", n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 3 }],
    } },
  ]);
  const mistakes = {
    open: mrow?.open?.[0]?.n ?? 0,
    due: mrow?.open?.[0]?.due ?? 0,
    resolved: mrow?.resolved?.[0]?.n ?? 0,
    repeat: (mrow?.repeat ?? []).map((r) => ({ chapter: r._id, n: r.n })),
    topChapters: (mrow?.byChapter ?? []).map((r) => ({ chapter: r._id, n: r.n })),
  };

  // Syllabus not attempted yet (all-time, any attempt kind; chapter names only)
  const syllabus = listOneShots(examMode).map((o) => ({ subject: o.subject, chapter: o.chapter }));
  const everDone = new Set((await TestAttempt.distinct("questions.chapter", { userId, examMode, status: "submitted" })).map(norm));
  const notAttempted = syllabus.filter((c) => !everDone.has(norm(c.chapter)));

  const lastAt = attempts[0]?.submittedAt ? new Date(attempts[0].submittedAt) : null;
  return {
    v: PROFILE_VERSION,
    examMode,
    builtAt: now.toISOString(),
    exam: examTarget(user, examMode, now),
    activity: { ...counts, attemptsCounted: attempts.length, lastActiveDaysAgo: lastAt ? Math.floor((now - lastAt) / DAY) : null },
    overall, timed: timed.questions ? { avgSec: timed.avgSec, accuracy: timed.accuracy } : null,
    subjects, weakest, strongest, mocks: mockRows, trend, lastMock, mistakes,
    syllabus: { total: syllabus.length, notAttemptedCount: notAttempted.length, notAttempted: notAttempted.map((c) => c.chapter) },
  };
}

// ── Profile → compact text for the AI ─────────────────────────

const chap = (c) => `${c.chapter} ${c.accuracy}% (${c.right + c.wrong} answered, ${c.wrong} wrong${c.avgSec ? `, ${c.avgSec} s/q` : ""})`;
const n = (k, one, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
const kindLabel = { fullMock: "full mock", allIndia: "All-India mock", freeMock: "free mock" };

function render(p, lim) {
  const L = [];
  L.push(`STUDY PROFILE — ${p.examMode}. Built by JNEET from this student's own attempts (NTA marking +4/−1/0). Use ONLY these numbers; if something is not here, say you don't have that data.`);
  if (p.exam) L.push(`Exam: ${p.exam.label}${p.exam.tentative ? " (date tentative)" : ""} in ${p.exam.days} days.`);
  const a = p.activity;
  if (!a.attemptsCounted) {
    L.push("No submitted practice or mocks yet.");
  } else {
    L.push(`Activity (last ${n(a.attemptsCounted, "attempt")}): ${n(a.practice, "chapter practice", "chapter practices")}, ${n(a.fullMock, "full mock")}, ${n(a.allIndia, "All-India mock")}${a.freeMock ? `, ${n(a.freeMock, "free mock")}` : ""}; last active ${a.lastActiveDaysAgo === 0 ? "today" : `${n(a.lastActiveDaysAgo, "day")} ago`}.`);
    const o = p.overall;
    L.push(`Overall: accuracy ${o.accuracy ?? "–"}% (${o.right} right, ${o.wrong} wrong, ${o.skipped} skipped); ${o.negativeLost} marks lost to negatives${p.timed?.avgSec ? `; ${p.timed.avgSec} s per question in timed mocks` : ""}.`);
    if (p.subjects.length) L.push(`Subjects: ${p.subjects.map((s) => `${s.subject} ${s.accuracy ?? "–"}%`).join(" · ")}.`);
  }
  if (p.mocks.length) {
    L.push(`Mocks (marks/max, oldest→newest): ${p.mocks.slice(-lim.mocks).map((m) => `${m.marks}/${m.max}`).join(", ")}${p.trend ? ` — ${p.trend.direction} (${p.trend.changePctPoints >= 0 ? "+" : ""}${p.trend.changePctPoints} pts)` : ""}.`);
  }
  if (p.lastMock) {
    const m = p.lastMock;
    L.push(`Last mock (${kindLabel[m.kind] ?? "mock"}, ${m.date}): ${m.marks}/${m.max}, accuracy ${m.accuracy ?? "–"}%, ${m.negativeLost} lost to negatives${m.mostWrong.length ? `; most wrong: ${m.mostWrong.slice(0, lim.mostWrong).map((x) => `${x.chapter} (${x.wrong})`).join(", ")}` : ""}.`);
  }
  if (p.weakest.length) L.push(`Weakest chapters: ${p.weakest.slice(0, lim.weak).map(chap).join("; ")}.`);
  if (p.strongest.length && lim.strong) L.push(`Strongest: ${p.strongest.slice(0, lim.strong).map((c) => `${c.chapter} ${c.accuracy}%`).join(", ")}.`);
  const mk = p.mistakes;
  if (mk.open || mk.resolved) {
    L.push(`Mistake Notebook: ${mk.open} open (${mk.due} due now), ${mk.resolved} cleared${mk.topChapters.length && lim.mistakeChapters ? `; most open: ${mk.topChapters.slice(0, lim.mistakeChapters).map((x) => `${x.chapter} ${x.n}`).join(", ")}` : ""}${mk.repeat.length ? `; repeated (wrong 2+ times): ${mk.repeat.slice(0, lim.repeat).map((x) => `${x.chapter} ${x.n}`).join(", ")}` : ""}.`);
  }
  if (p.syllabus.notAttemptedCount) {
    const shown = p.syllabus.notAttempted.slice(0, lim.notAttempted);
    L.push(`Not attempted yet: ${p.syllabus.notAttemptedCount} of ${p.syllabus.total} chapters${shown.length ? ` (e.g. ${shown.join(", ")})` : ""}.`);
  }
  return L.join("\n");
}

const LIMITS = [
  { mocks: 5, mostWrong: 3, weak: 5, strong: 3, mistakeChapters: 3, repeat: 3, notAttempted: 6 },
  { mocks: 4, mostWrong: 3, weak: 4, strong: 2, mistakeChapters: 2, repeat: 2, notAttempted: 4 },
  { mocks: 3, mostWrong: 2, weak: 3, strong: 1, mistakeChapters: 1, repeat: 2, notAttempted: 2 },
  { mocks: 3, mostWrong: 2, weak: 3, strong: 0, mistakeChapters: 0, repeat: 1, notAttempted: 0 },
];

/** Profile → text, shrinking lists until it fits MAX_TEXT_CHARS (≈ 400 tokens). */
export function profileText(p) {
  if (!p) return "";
  let text = "";
  for (const lim of LIMITS) {
    text = render(p, lim);
    if (text.length <= MAX_TEXT_CHARS) return text;
  }
  // last resort (very long chapter names): hard cut at a line end
  const cut = text.slice(0, MAX_TEXT_CHARS);
  return cut.slice(0, Math.max(cut.lastIndexOf("\n"), 200));
}

// ── Cache ─────────────────────────────────────────────────────

const memoryOn = (user) => user?.aiMemory !== false;

/** Mark the cached profile out of date (cheap; call on every answer/submit). */
export async function markStudyProfileStale(userId) {
  if (!userId) return;
  await StudyProfile.updateOne({ userId }, { $set: { stale: true } }).catch(() => {});
}

/** After a submit: mark stale, then rebuild in the background (never blocks the response). */
export function refreshStudyProfileSoon(user) {
  if (!user || !memoryOn(user)) return;
  const userId = user._id ?? user.id;
  markStudyProfileStale(userId).then(() => {
    setImmediate(() => getStudyProfile(user, { force: true }).catch((e) => console.warn("[study-profile]", e.message)));
  });
}

/**
 * Cached profile for a student, or null when "AI remembers my study
 * progress" is off. Returns { data, text, tokens, builtAt }.
 */
export async function getStudyProfile(user, { now = new Date(), force = false } = {}) {
  if (!user || !memoryOn(user)) return null;
  const userId = user._id ?? user.id;
  if (!force) {
    const hit = await StudyProfile.findOne({ userId }).lean();
    if (hit && !hit.stale && hit.examMode === user.examMode && hit.version === PROFILE_VERSION &&
        istDayKey(hit.builtAt) === istDayKey(now) && (!hit.openAllIndiaUntil || hit.openAllIndiaUntil > now)) {
      return { data: hit.data, text: hit.text, tokens: estimateTokens(hit.text), builtAt: hit.builtAt };
    }
  }
  const data = await buildStudyProfile({ _id: userId, examMode: user.examMode, targetExam: user.targetExam }, { now });
  const text = profileText(data);
  // A sitting still hidden because its All-India Mock is open → rebuild when it closes.
  const nextClose = await nextOpenAllIndiaClose(userId, user.examMode, now);
  await StudyProfile.updateOne(
    { userId },
    { $set: { examMode: user.examMode, version: PROFILE_VERSION, data, text, builtAt: now, stale: false, openAllIndiaUntil: nextClose } },
    { upsert: true }
  );
  return { data, text, tokens: estimateTokens(text), builtAt: now };
}

async function nextOpenAllIndiaClose(userId, examMode, now) {
  const ids = await TestAttempt.distinct("allIndiaMockId", { userId, examMode, allIndiaMockId: { $exists: true } });
  if (!ids.length) return null;
  const m = await AllIndiaMock.findOne({ _id: { $in: ids }, closesAt: { $gt: now } }).sort({ closesAt: 1 }).select("closesAt").lean();
  return m?.closesAt ?? null;
}

/** Turned off (or account deleted): drop what we kept. */
export async function deleteStudyProfile(userId) {
  await StudyProfile.deleteOne({ userId }).catch(() => {});
}
