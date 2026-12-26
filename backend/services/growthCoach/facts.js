// ============================================================
//  JNEET+ AI — services/growthCoach/facts.js   (code only, no AI)
//  Long-term study facts for the Growth Coach, from EVERY source: chapter
//  tests, full mocks, All-India (after close), PYQ practice, Revision
//  (all TestAttempts — WMS is a view over the same attempts) + Mistake
//  Notebook. Strict NTA +4/−1 (countRows from studyHistory.js, numericals
//  included). Study numbers only — no name, email or DOB.
//  Cached per student; rebuilt as soon as a newer submitted attempt exists.
// ============================================================

import TestAttempt from "../../models/TestAttempt.js";
import MistakeEntry from "../../models/MistakeEntry.js";
import { countRows, openMockIds } from "../studyHistory.js";

const DAY = 86_400_000;
export const WINDOW_DAYS = 120;
const MAX_ATTEMPTS = 150;
export const MIN_ATTEMPTS = 3;          // fewer → "low confidence"
export const MIN_CHAPTER_QS = 15;       // a chapter is named only with this many answered
const TREND_SPLIT_DAYS = 14;            // "2 hafte pehle … ab …"
const MIN_TREND_QS = 5;

const istDay = (d) => new Date(new Date(d).getTime() + 330 * 60_000).toISOString().slice(0, 10);
const clean = (s) => String(s ?? "").replace(/[\r\n<>{}`]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
const answered = (q) => q.selectedIndex !== null && q.selectedIndex !== undefined;

export function sourceOf(a) {
  if (a.allIndiaMockId) return "allIndia";
  const full = a.mode === "test" && (a.subject === "All Subjects" || new Set(a.questions.map((q) => q.subject)).size > 1);
  if (full) return "fullMock";
  if (a.mode === "revision") return a.questions.some((q) => q.source === "pyq") ? "pyqPractice" : "revision";
  return "chapterTest";
}

function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

// Why a chapter's answers go wrong — from data only, labelled "likely".
//   time:  wrong answers took ≥ 1.5× the student's usual time per question
//   silly: most wrong answers were fast (≤ 0.5× usual) — rushed, not unknown
//   calc:  most wrong answers are numericals
//   concept: everything else (or repeat mistakes in the notebook)
export function mistakePattern(rows, usualSec) {
  const wrong = rows.filter((q) => answered(q) && q.selectedIndex !== q.correctIndex);
  if (!wrong.length) return null;
  const secs = wrong.map((q) => q.timeSpentSec).filter((t) => Number.isFinite(t) && t > 0);
  const m = median(secs);
  if (usualSec && m !== null && secs.length >= 3) {
    if (m >= usualSec * 1.5) return "time";
    if (secs.filter((t) => t <= usualSec * 0.5).length / secs.length >= 0.5) return "silly";
  }
  if (wrong.filter((q) => q.type === "numeric").length / wrong.length >= 0.5) return "calc";
  return "concept";
}

export function computeFacts(attempts, mistakes, { now = new Date() } = {}) {
  const bySource = { chapterTest: 0, fullMock: 0, allIndia: 0, pyqPractice: 0, revision: 0 };
  for (const a of attempts) bySource[sourceOf(a)] += 1;

  const allRows = attempts.flatMap((a) => a.questions);
  const usualSec = median(allRows.map((q) => q.timeSpentSec).filter((t) => Number.isFinite(t) && t > 0));
  const repeatBy = new Map();
  for (const m of mistakes) {
    if ((m.wrongCount ?? 0) >= 2) repeatBy.set(`${m.subject}|${m.chapter}`, (repeatBy.get(`${m.subject}|${m.chapter}`) ?? 0) + 1);
  }

  const split = now.getTime() - TREND_SPLIT_DAYS * DAY;
  const byChapter = new Map();
  for (const a of attempts) {
    const recent = new Date(a.submittedAt).getTime() >= split;
    for (const q of a.questions) {
      const k = `${q.subject}|${q.chapter}`;
      const e = byChapter.get(k) ?? { rows: [], before: [], recent: [] };
      e.rows.push(q);
      (recent ? e.recent : e.before).push(q);
      byChapter.set(k, e);
    }
  }
  const chapters = [...byChapter].map(([k, e]) => {
    const [subject, chapter] = k.split("|");
    const t = countRows(e.rows);
    const ans = t.correct + t.wrong;
    const b = countRows(e.before); const r = countRows(e.recent);
    const trend = b.correct + b.wrong >= MIN_TREND_QS && r.correct + r.wrong >= MIN_TREND_QS
      ? { before: b.accuracy, now: r.accuracy, days: TREND_SPLIT_DAYS } : null;
    const repeat = repeatBy.get(k) ?? 0;
    return {
      subject: clean(subject), chapter: clean(chapter), answered: ans, correct: t.correct, wrong: t.wrong, skipped: t.skipped,
      accuracy: t.accuracy, negativeMarks: t.wrong, marks: t.marks, avgSec: t.avgSec,
      enough: ans >= MIN_CHAPTER_QS, trend, repeatMistakes: repeat,
      pattern: mistakePattern(e.rows, usualSec),
    };
  });

  const enough = chapters.filter((c) => c.enough && c.accuracy !== null);
  const strong = enough.filter((c) => c.accuracy >= 75).sort((a, b) => b.accuracy - a.accuracy || b.answered - a.answered).slice(0, 3);
  const weak = enough.filter((c) => c.accuracy < 60).sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong).slice(0, 4);

  // overall accuracy per attempt, oldest → newest (last 10)
  const series = [...attempts].sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt)).slice(-10)
    .map((a) => ({ date: istDay(a.submittedAt), accuracy: countRows(a.questions).accuracy })).filter((x) => x.accuracy !== null);

  // revision consistency: IST days with a revision / PYQ-practice session in the last 14
  const last14 = new Set(Array.from({ length: 14 }, (_, i) => istDay(new Date(now.getTime() - i * DAY))));   // today + 13 days
  const revDays = new Set(attempts.filter((a) => a.mode === "revision" && last14.has(istDay(a.submittedAt))).map((a) => istDay(a.submittedAt)));
  let streak = 0;
  for (let d = new Date(now); ; d = new Date(d.getTime() - DAY)) {
    if (revDays.has(istDay(d))) streak += 1;
    else if (streak > 0 || istDay(d) !== istDay(now)) break;   // today may still be empty
  }

  const repeatedTopics = [...repeatBy].sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([k, n]) => { const [subject, chapter] = k.split("|"); return { subject: clean(subject), chapter: clean(chapter), repeatMistakes: n }; });

  const total = countRows(allRows);
  return {
    confidence: attempts.length < MIN_ATTEMPTS || enough.length === 0 ? "low" : "ok",
    totals: { attempts: attempts.length, questionsAnswered: total.correct + total.wrong, accuracy: total.accuracy, negativeMarks: total.wrong, bySource, openMistakes: mistakes.length },
    strong, weak,
    trends: enough.filter((c) => c.trend).map((c) => ({ subject: c.subject, chapter: c.chapter, ...c.trend })).slice(0, 6),
    repeatedTopics,
    accuracySeries: series,
    revision: { daysLast14: revDays.size, streak },
    usualSecPerQuestion: usualSec,
    chapters: enough.map(({ subject, chapter, answered: a, accuracy, avgSec, negativeMarks, pattern }) => ({ subject, chapter, answered: a, accuracy, avgSec, negativeMarks, pattern })),
  };
}

const cache = new Map();   // userId|exam → { stamp, facts }
export function _resetFactsCache() { cache.clear(); }

export async function getGrowthFacts(userId, examMode, { now = new Date() } = {}) {
  const k = `${userId}|${examMode}`;
  const newest = await TestAttempt.findOne({ userId, examMode, status: "submitted", practiceOfMockId: null }).sort({ submittedAt: -1 }).select("submittedAt").lean();
  const openCount = await MistakeEntry.countDocuments({ userId, examMode, resolvedAt: null });
  const stamp = `${newest?.submittedAt?.getTime?.() ?? 0}|${openCount}|${istDay(now)}`;
  const hit = cache.get(k);
  if (hit && hit.stamp === stamp) return hit.facts;

  const raw = await TestAttempt.find({ userId, examMode, status: "submitted", practiceOfMockId: null, submittedAt: { $gte: new Date(now.getTime() - WINDOW_DAYS * DAY) } })
    .sort({ submittedAt: -1 }).limit(MAX_ATTEMPTS)
    .select("mode late subject chapter allIndiaMockId submittedAt questions.subject questions.chapter questions.selectedIndex questions.correctIndex questions.timeSpentSec questions.type questions.source")
    .lean();
  const hidden = await openMockIds(raw, now);   // open All-India sittings stay out until close
  const attempts = raw.filter((a) => !a.allIndiaMockId || !hidden.has(String(a.allIndiaMockId)));
  const mistakes = await MistakeEntry.find({ userId, examMode, resolvedAt: null }).select("subject chapter wrongCount").lean();
  const facts = computeFacts(attempts, mistakes, { now });
  if (cache.size > 5000) cache.clear();
  cache.set(k, { stamp, facts });
  return facts;
}
