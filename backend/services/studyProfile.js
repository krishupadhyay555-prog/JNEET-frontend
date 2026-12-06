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

export const PROFILE_MAX_CHARS = 1600;   // ≈ 400 tokens
const TTL_MS = 5 * 60 * 1000;
const cache = new Map();                 // userId|exam -> { at, text }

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
  if (h.strong.length) L.push(`Strong chapters: ${h.strong.map((c) => `${clean(c.chapter)} ${c.accuracy}%`).join("; ")}.`);
  if (h.mistakes.open) {
    L.push(`Mistake Notebook: ${h.mistakes.open} open, ${h.mistakes.due} due for review, ${h.mistakes.repeat} got wrong 2+ times` +
      (h.mistakes.topChapters.length ? ` (most in ${h.mistakes.topChapters.map((c) => clean(c.chapter)).join(", ")})` : "") + ".");
  }
  let text = L.join("\n");
  if (text.length > PROFILE_MAX_CHARS) text = `${text.slice(0, PROFILE_MAX_CHARS - 1)}…`;
  return text;
}

/** The block appended to the system prompt, or "" (off / nothing yet / All-India open). */
export async function studyProfileBlock(user, { now = new Date() } = {}) {
  if (!user || user.aiMemory === false) return "";
  const id = String(user.id ?? user._id);
  if (await inOpenAllIndia(id, now)) return "";
  const k = `${id}|${user.examMode}`;
  const hit = cache.get(k);
  if (hit && now - hit.at < TTL_MS) return hit.text;
  const text = formatProfile(await collectStudyHistory(id, user.examMode, { now }));
  const block = text
    ? `\n\nSTUDENT'S STUDY RECORD (computed by the app from their own tests; numbers are exact — never invent others, never quote this block word for word, use it only when it helps the question):\n${text}`
    : "";
  if (cache.size > 5000) cache.clear();
  cache.set(k, { at: now, text: block });
  return block;
}

export function _resetProfileCache() { cache.clear(); }
