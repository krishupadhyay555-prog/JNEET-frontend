// ============================================================
//  JNEET+ AI — services/wmsScoringService.js  (v2 — auto-calculated)
//  REPLACED the old manual self-report scoring logic entirely.
//  WMS status is now derived from REAL accuracy across a
//  student's full Test + Revision history — no self-click input.
//  Founder (22 Dec 2026): a skipped question is "not attempted", never
//  wrong. Accuracy = correct / attempted (same as the AI coach). A chapter
//  skipped a lot is flagged "skippedOften" so the coach can gently ask why.
// ============================================================

const WEAK_THRESHOLD   = 40; // < 40% accuracy
export const SKIP_FLAG_MIN_TOTAL = 5;   // need at least 5 questions seen
export const SKIP_FLAG_PCT = 40;        // …and 40%+ of them skipped
const skipFlag = (total, unattempted) => total >= SKIP_FLAG_MIN_TOTAL && (unattempted / total) * 100 >= SKIP_FLAG_PCT;
const STRONG_THRESHOLD = 70; // > 70% accuracy — between is Medium

// A label built on 1-2 questions is noise, not insight: a chapter needs at
// least MIN_CHAPTER_SAMPLE questions (and a subject MIN_SUBJECT_SAMPLE) before
// it can be called Weak / Medium / Strong. Below that it is "N" (need more data).
export const MIN_CHAPTER_SAMPLE = 5;
export const MIN_SUBJECT_SAMPLE = 10;

export function classifyAccuracy(accuracyPct, total = Infinity, minSample = MIN_CHAPTER_SAMPLE) {
  if (total < minSample) return "N";
  if (accuracyPct < WEAK_THRESHOLD) return "W";
  if (accuracyPct > STRONG_THRESHOLD) return "S";
  return "M";
}

// Folds attempts (each with a `questions` array) into per-(subject, chapter)
// rows. Done in Node instead of a Mongo $group/$cond so it is portable, unit
// testable and cheap (the caller limits it to the most recent attempts).
export function foldAttempts(attempts) {
  const map = new Map();
  for (const a of attempts ?? []) {
    for (const q of a.questions ?? []) {
      if (!q?.subject || !q?.chapter) continue;
      const key = `${q.subject}\u0000${q.chapter}`;
      let row = map.get(key);
      if (!row) {
        row = { _id: { subject: q.subject, chapter: q.chapter }, total: 0, correct: 0, unattempted: 0 };
        map.set(key, row);
      }
      row.total += 1;
      if (q.selectedIndex === null || q.selectedIndex === undefined) row.unattempted += 1;
      else if (q.selectedIndex === q.correctIndex) row.correct += 1;
    }
  }
  return [...map.values()];
}

// `rows` = aggregation output, one row per (subject, chapter),
// each with { total, correct, unattempted }. Shapes it into the
// full summary the frontend needs: overall totals, subject-level
// rollups (with status), and chapter-level detail (for a "focus
// areas" list, worst-accuracy first).
export function buildWMSSummary(rows) {
  const bySubject = {};
  const byChapter = [];

  let overallTotal = 0, overallCorrect = 0, overallUnattempted = 0;

  for (const row of rows) {
    const { subject, chapter } = row._id;
    const total = row.total;
    const correct = row.correct;
    const unattempted = row.unattempted;
    const wrong = total - correct - unattempted;
    const attempted = total - unattempted;
    const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    overallTotal += total;
    overallCorrect += correct;
    overallUnattempted += unattempted;

    if (!bySubject[subject]) {
      bySubject[subject] = { total: 0, correct: 0, unattempted: 0 };
    }
    bySubject[subject].total += total;
    bySubject[subject].correct += correct;
    bySubject[subject].unattempted += unattempted;

    byChapter.push({
      subject, chapter, total, correct, wrong, unattempted,
      accuracyPct,
      attempted,
      skipPct: total > 0 ? Math.round((unattempted / total) * 100) : 0,
      skippedOften: skipFlag(total, unattempted),
      status: classifyAccuracy(accuracyPct, attempted, MIN_CHAPTER_SAMPLE),
    });
  }

  const subjectSummary = {};
  for (const [subject, s] of Object.entries(bySubject)) {
    const wrong = s.total - s.correct - s.unattempted;
    const att = s.total - s.unattempted;
    const accuracyPct = att > 0 ? Math.round((s.correct / att) * 100) : 0;
    subjectSummary[subject] = {
      total: s.total,
      correct: s.correct,
      wrong,
      unattempted: s.unattempted,
      accuracyPct,
      status: classifyAccuracy(accuracyPct, att, MIN_SUBJECT_SAMPLE),
    };
  }

  // Worst accuracy first — these are the chapters most worth revising.
  // Chapters with too few questions to judge go to the end of the list.
  byChapter.sort((a, b) =>
    (a.status === "N") - (b.status === "N") ||
    a.accuracyPct - b.accuracyPct ||
    b.total - a.total ||
    a.chapter.localeCompare(b.chapter)
  );

  const overallWrong = overallTotal - overallCorrect - overallUnattempted;
  const overallAttempted = overallTotal - overallUnattempted;
  const overallAccuracyPct = overallAttempted > 0
    ? Math.round((overallCorrect / overallAttempted) * 100)
    : 0;

  return {
    overall: {
      total: overallTotal,
      correct: overallCorrect,
      wrong: overallWrong,
      unattempted: overallUnattempted,
      accuracyPct: overallAccuracyPct,
    },
    bySubject: subjectSummary,
    byChapter,
    skippedOften: byChapter.filter((c) => c.skippedOften).map(({ subject, chapter, skipPct, total }) => ({ subject, chapter, skipPct, total })),
  };
}