// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/studyProfile.js
//  Compact study-only profile (≤ ~400 tokens) the AI mentor reads after
//  its fixed system prompt, so it can say "your Thermodynamics accuracy
//  is 42% — let's fix that". Study numbers only: no name, email, DOB,
//  phone, city or school ever goes in. Off when the student turns off
//  Settings → AI memory, and hidden while their All-India Mock is open.
// ─────────────────────────────────────────────────────────────
import { collectStudyHistory } from "./studyHistory.js";
import { inOpenAllIndia } from "../middleware/allIndiaLock.js";
import { getTargetExamOptions } from "../config/targetExams.js";
import TestAttempt from "../models/TestAttempt.js";
import MistakeEntry from "../models/MistakeEntry.js";

export const PROFILE_MAX_CHARS = 1600;   // ≈ 400 tokens
const TTL_MS = 5 * 60 * 1000;
const cache = new Map();                 // userId|exam -> { at, stamp, text }
const DAY = 86_400_000;

const dateIst = (d) => new Date(new Date(d).getTime() + 330 * 60_000).toISOString().slice(0, 10);
// Keep chapter names harmless inside the prompt (they come from our own
// question bank, but never let a stray line break or bracket through).
const clean = (s) => String(s ?? "").replace(/[\r\n<>{}`]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

/** Turn study numbers into a short, factual text block. Returns "" if there is nothing yet. */
export function formatProfile(h) {
  if (!h || (!h.attemptCount && !h.mistakes.open)) return "";
  const L = [];
  if (h.mocks.length) {
    L.push(`Recent full mocks (newest first, NTA marking +4/−1): ${h.mocks.map((m) =>
      `${dateIst(m.at)}${m.allIndia ? " All-India" : ""} ${m.marks}/${m.max}, accuracy ${m.accuracy ?? "–"}%, ${m.wrong} wrong, ${m.skipped} skipped`).join("; ")}.`);
  }
  L.push(`Last ${90} days: ${h.chapterTests} chapter tests, ${h.revisionSessions} revision sessions (${h.revisionLast7} in the last 7 days).`);
  if (h.weak.length) {
    L.push(`Weakest chapters (accuracy, wrong answers): ${h.weak.map((c) => `${clean(c.subject)} – ${clean(c.chapter)} ${c.accuracy}% (${c.wrong} wrong)`).join("; ")}.`);
  }
  if (h.skippedOften?.length) {
    L.push(`Often skipped (not wrong — skipping is fine; if it fits the conversation, kindly ask once why: the method, time, or playing safe — never pressure): ${h.skippedOften.map((c) => `${clean(c.subject)} – ${clean(c.chapter)} ${c.skipped}/${c.total} skipped`).join("; ")}.`);
  }
  if (h.strong.length) L.push(`Strong chapters: ${h.strong.map((c) => `${clean(c.chapter)} ${c.accuracy}%`).join("; ")}.`);
  if (h.mistakes.open) {
    L.push(`Mistake Notebook: ${h.mistakes.open} open, ${h.mistakes.due} due for review, ${h.mistakes.repeat} got wrong 2+ times` +
      (h.mistakes.topChapters.length ? ` (most in ${h.mistakes.topChapters.map((c) => clean(c.chapter)).join(", ")})` : "") + ".");
  }
  const recent = (h.mistakes.recent ?? []).filter((m) => m.text || m.chapter);
  if (recent.length) {
    L.push(`Recent Mistake Notebook items (refer to these when relevant): ${recent.map((m) =>
      `[${clean(m.subject)} – ${clean(m.chapter)}, ${m.reason === "skipped" ? "skipped" : `wrong ${m.wrongCount}×`}] ${clean(m.text)}`).join("; ")}.`);
  }
  let text = L.join("\n");
  if (text.length > PROFILE_MAX_CHARS) text = `${text.slice(0, PROFILE_MAX_CHARS - 1)}…`;
  return text;
}

/** "Exam: NEET UG — NEET 2027 (tentative), 132 days left." Uses the student's own target when it matches the exam. */
export function examLine(user, now = new Date()) {
  const mode = user?.examMode === "JEE" ? "JEE" : "NEET";
  const opts = getTargetExamOptions().filter((o) => o.examMode === mode);
  const own = opts.find((o) => o.key === user?.targetExam && new Date(o.date) > now);
  const next = own ?? opts.filter((o) => new Date(o.date) > now).sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const name = mode === "JEE" ? "JEE Main" : "NEET UG";
  if (!next) return `Exam: ${name}.`;
  // IST calendar days: "1 day left" all through the day before the exam.
  const istDay = (d) => Math.floor((new Date(d).getTime() + 330 * 60_000) / DAY);
  const days = Math.max(0, istDay(next.date) - istDay(now));
  return `Exam: ${name} — target ${next.label}${next.tentative ? " (date tentative)" : ""}, ${days} day${days === 1 ? "" : "s"} left.`;
}

// Changes whenever a test is submitted or a Mistake Notebook item changes, so the
// cache can never serve numbers from before the student's latest test.
async function freshnessStamp(userId, examMode) {
  const [a, m] = await Promise.all([
    TestAttempt.findOne({ userId, examMode }).sort({ updatedAt: -1 }).select("updatedAt").lean(),
    MistakeEntry.findOne({ userId, examMode }).sort({ updatedAt: -1 }).select("updatedAt").lean(),
  ]);
  return `${a?.updatedAt ? new Date(a.updatedAt).getTime() : 0}|${m?.updatedAt ? new Date(m.updatedAt).getTime() : 0}`;
}

/** The block appended to the system prompt, or "" (off / nothing yet / All-India open). */
export async function studyProfileBlock(user, { now = new Date() } = {}) {
  if (!user || user.aiMemory === false) return "";
  const id = String(user.id ?? user._id);
  if (await inOpenAllIndia(id, now)) return "";
  const k = `${id}|${user.examMode}`;
  const stamp = await freshnessStamp(id, user.examMode);
  const hit = cache.get(k);
  let text;
  if (hit && hit.stamp === stamp && now - hit.at < TTL_MS) text = hit.text;
  else {
    text = formatProfile(await collectStudyHistory(id, user.examMode, { now }));
    if (cache.size > 5000) cache.clear();
    cache.set(k, { at: now, stamp, text });
  }
  // Exam + days left is always fresh (never cached) and goes in even before the first test.
  return `\n\nSTUDENT'S STUDY RECORD (computed by the app from their own tests; numbers are exact — never invent others, never quote this block word for word). Use it to coach: connect your explanation to a weak chapter or one of their own past mistakes below when it is relevant, and pace advice to the days left:\n${examLine(user, now)}${text ? `\n${text}` : ""}`;
}

export function _resetProfileCache() { cache.clear(); }
