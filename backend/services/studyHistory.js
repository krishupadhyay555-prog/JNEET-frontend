// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/studyHistory.js
//  One place that turns a student's own study record into numbers:
//  full mocks, chapter tests, revision, All-India Mocks (only after they
//  close) and the Mistake Notebook. Pure counting in code, strict NTA
//  marking (+4 right, −1 wrong, 0 skipped — numericals included, as NTA
//  marks them since 2024). Used by the AI study profile (chat memory)
//  and the mock-analysis coach. Never reads name / email / DOB.
// ─────────────────────────────────────────────────────────────
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import MistakeEntry from "../models/MistakeEntry.js";

const DAY = 86_400_000;
export const HISTORY_DAYS = 90;
const MAX_ATTEMPTS = 80;

const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const answered = (q) => q.selectedIndex !== null && q.selectedIndex !== undefined;

/** Counts for a list of attempt questions. Strict NTA: +4 / −1 / 0. */
export function countRows(rows) {
  const t = { total: rows.length, correct: 0, wrong: 0, skipped: 0, timeSec: 0, timed: 0 };
  for (const q of rows) {
    if (!answered(q)) t.skipped += 1;
    else if (q.selectedIndex === q.correctIndex) t.correct += 1;
    else t.wrong += 1;
    if (Number.isFinite(q.timeSpentSec) && q.timeSpentSec > 0) { t.timeSec += q.timeSpentSec; t.timed += 1; }
  }
  t.marks = t.correct * 4 - t.wrong;
  t.negative = t.wrong;
  t.accuracy = pct(t.correct, t.correct + t.wrong);
  t.avgSec = t.timed ? Math.round(t.timeSec / t.timed) : null;
  delete t.timed;
  return t;
}

/** Attempts of All-India Mocks that have not closed yet must stay hidden. */
export async function openMockIds(attempts, now) {
  const ids = [...new Set(attempts.filter((a) => a.allIndiaMockId).map((a) => String(a.allIndiaMockId)))];
  if (!ids.length) return new Set();
  const open = await AllIndiaMock.find({ _id: { $in: ids }, closesAt: { $gt: now } }).select("_id").lean();
  return new Set(open.map((m) => String(m._id)));
}

/**
 * Everything we know about the student's study, as numbers.
 * `before` (optional): only attempts submitted at or before this time
 * (so a coach for an old attempt compares with what came before it).
 */
export async function collectStudyHistory(userId, examMode, { now = new Date(), before = null } = {}) {
  const until = before ? new Date(Math.min(new Date(before).getTime(), now.getTime())) : now;
  const raw = await TestAttempt.find({
    userId, examMode, status: "submitted", practiceOfMockId: null,   // All-India past-paper practice stays out
    submittedAt: { $gte: new Date(now.getTime() - HISTORY_DAYS * DAY), $lte: until },
  })
    .sort({ submittedAt: -1 }).limit(MAX_ATTEMPTS)
    .select("mode late subject chapter allIndiaMockId submittedAt marksObtained maxMarks questions.subject questions.chapter questions.selectedIndex questions.correctIndex questions.timeSpentSec questions.type")
    .lean();
  const hidden = await openMockIds(raw, now);
  const attempts = raw.filter((a) => !a.allIndiaMockId || !hidden.has(String(a.allIndiaMockId)));

  const isFull = (a) => a.mode === "test" && (a.allIndiaMockId || a.subject === "All Subjects" || new Set(a.questions.map((q) => q.subject)).size > 1);
  // Late practice mocks (submitted after the deadline) stay out of trends.
  const mocks = attempts.filter((a) => isFull(a) && !a.late).map((a) => {
    const t = countRows(a.questions);
    return { at: a.submittedAt, allIndia: Boolean(a.allIndiaMockId), marks: t.marks, max: a.maxMarks ?? t.total * 4, accuracy: t.accuracy, wrong: t.wrong, skipped: t.skipped, total: t.total };
  });
  const chapterTests = attempts.filter((a) => a.mode === "test" && !isFull(a)).length;
  const revisionSessions = attempts.filter((a) => a.mode === "revision").length;
  const revisionLast7 = attempts.filter((a) => a.mode === "revision" && now - new Date(a.submittedAt) <= 7 * DAY).length;

  // Chapter accuracy over every question the student answered (tests + revision).
  const byChapter = new Map();
  for (const a of attempts) {
    for (const q of a.questions) {
      const k = `${q.subject}|${q.chapter}`;
      if (!byChapter.has(k)) byChapter.set(k, []);
      byChapter.get(k).push(q);
    }
  }
  const chapters = [...byChapter].map(([k, rows]) => {
    const [subject, chapter] = k.split("|");
    return { subject, chapter, ...countRows(rows) };
  });
  const weak = chapters
    .filter((c) => c.correct + c.wrong >= 4 && c.accuracy !== null && c.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong).slice(0, 6);
  // Chapters skipped a lot (founder: not a mistake — ask kindly why).
  const skippedOften = chapters
    .filter((c) => c.total >= 5 && c.skipped / c.total >= 0.4)
    .sort((a, b) => b.skipped / b.total - a.skipped / a.total).slice(0, 3)
    .map((c) => ({ subject: c.subject, chapter: c.chapter, skipped: c.skipped, total: c.total }));
  const strong = chapters
    .filter((c) => c.correct + c.wrong >= 6 && c.accuracy >= 85)
    .sort((a, b) => b.accuracy - a.accuracy || b.correct - a.correct).slice(0, 3);

  // Mistake Notebook: open entries, repeats (wrong 2+ times), due now.
  const open = await MistakeEntry.find({ userId, examMode, resolvedAt: null })
    .select("subject chapter wrongCount nextReviewAt reason updatedAt q.questionText").lean();
  const mChap = new Map();
  for (const m of open) {
    const k = `${m.subject}|${m.chapter}`;
    const e = mChap.get(k) ?? { subject: m.subject, chapter: m.chapter, open: 0, repeat: 0 };
    e.open += 1;
    if ((m.wrongCount ?? 0) >= 2) e.repeat += 1;
    mChap.set(k, e);
  }
  const mistakes = {
    open: open.length,
    due: open.filter((m) => new Date(m.nextReviewAt) <= now).length,
    repeat: open.filter((m) => (m.wrongCount ?? 0) >= 2).length,
    topChapters: [...mChap.values()].sort((a, b) => b.repeat - a.repeat || b.open - a.open).slice(0, 5),
    // A few concrete recent items so the AI coach can refer to the student's own mistakes.
    recent: [...open].sort((a, b) => new Date(b.updatedAt ?? 0) - new Date(a.updatedAt ?? 0)).slice(0, 4)
      .map((m) => ({ subject: m.subject, chapter: m.chapter, reason: m.reason ?? "wrong", wrongCount: m.wrongCount ?? 0, text: m.q?.questionText ?? "" })),
  };

  return { examMode, mocks: mocks.slice(0, 6), chapterTests, revisionSessions, revisionLast7, chapters, weak, strong, skippedOften, mistakes, attemptCount: attempts.length };
}
