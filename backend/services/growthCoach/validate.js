// ============================================================
//  JNEET+ AI — services/growthCoach/validate.js
//  Keeps only what our facts back up (same idea as analysisCoach's
//  keepVerified): every number must exist in FACTS, every chapter must be
//  one FACTS names for that role, no answers to questions (the official
//  bank / NTA key is the only source of answers — the coach gives none),
//  no marks promises, no health claims. Plus the rule-based coach used
//  when the AI is off / over budget / fails (never a blank card).
// ============================================================

import { numbersIn, keepVerified } from "../analysisCoach.js";
import { LOW_DATA_NOTE } from "./prompt.js";

const ANSWER = /\b(answer|ans\b|correct option|option\s*\(?[a-d1-4]\)?\s*(is|hai)|the key)\b/i;
const PROMISE = /\b(guarantee|pakka|100\s*%|surely (get|score)|will (get|score|crack)|selection (pakka|sure)|rank \d)/i;
const HEALTH = /\b(stress|anxiety|anxious|depress\w*|mental|sleep|neend|doctor|medicine|therapy|panic)\b/i;

const sentences = (s) => String(s ?? "").replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g) ?? [];
// One sentence at a time: number check + content rules.
export function keepSafe(text, allowed, { smallCounts = false } = {}) {
  return sentences(text).filter((p) => {
    if (ANSWER.test(p) || PROMISE.test(p) || HEALTH.test(p)) return false;
    if (smallCounts && !/%/.test(p)) return [...numbersIn(p)].every((n) => allowed.has(n) || Number(n) <= 30);
    return keepVerified(p, allowed) !== "";
  }).join(" ").trim().slice(0, 400);
}

const key = (c) => String(c ?? "").trim().toLowerCase();
const list = (x) => (Array.isArray(x) ? x : []);

export function validateGrowth(raw, facts, lang = "english") {
  const allowed = numbersIn(facts);
  const low = facts.confidence === "low";
  const strongMap = new Map(facts.strong.map((c) => [key(c.chapter), c]));
  const weakMap = new Map(facts.weak.map((c) => [key(c.chapter), c]));
  const trendMap = new Map(facts.trends.map((t) => [key(t.chapter), t]));

  const strong = low ? [] : list(raw?.strong).filter((s) => strongMap.has(key(s?.chapter)))
    .map((s) => ({ chapter: strongMap.get(key(s.chapter)).chapter, note: keepSafe(s.note, allowed) })).filter((s) => s.note).slice(0, 3);
  const weak = low ? [] : list(raw?.weak).filter((w) => weakMap.has(key(w?.chapter))).map((w) => {
    const c = weakMap.get(key(w.chapter));
    return {
      chapter: c.chapter, pattern: c.pattern ?? "concept", why: keepSafe(w.why, allowed),
      fixes: list(w.fixes).map((f) => keepSafe(f, allowed, { smallCounts: true })).filter(Boolean).slice(0, 3),
    };
  }).filter((w) => w.why || w.fixes.length).slice(0, 3);
  const plan = list(raw?.plan).map((t) => keepSafe(t, allowed, { smallCounts: true })).filter(Boolean).slice(0, 7);
  // before → after text comes from our numbers, never the model's
  const progress = list(raw?.progress).filter((p) => trendMap.has(key(p?.chapter))).slice(0, 3)
    .map((p) => progressLine(trendMap.get(key(p.chapter)), lang));

  return {
    lowData: low ? LOW_DATA_NOTE[lang] : "",
    strong, weak, plan: plan.length === 7 ? plan : ruleGrowth(facts, lang).plan,
    nudge: keepSafe(raw?.nudge, allowed) || nudgeLine(facts, lang),
    progress,
  };
}

const H = (lang, hi, en) => (lang === "hinglish" ? hi : en);
function progressLine(t, lang) {
  return { chapter: t.chapter, text: H(lang, `${t.days} din pehle ${t.chapter} ${t.before}%, ab ${t.now}%`, `${t.chapter}: ${t.before}% ${t.days} days ago, ${t.now}% now`) };
}
function nudgeLine(f, lang) {
  const d = f.revision.daysLast14;
  return H(lang, `Pichhle 14 din mein ${d} din revision hua — roz thoda revise karo, consistency hi progress laati hai.`,
    `You revised on ${d} of the last 14 days — a little revision every day is what builds progress.`);
}
const FIX = {
  concept: { hinglish: ["OneShot page padho, phir 10 PYQs isi chapter se lagao.", "Har galat question ka concept ek line mein Mistake Notebook mein likho."], english: ["Read the OneShot page, then do 10 PYQs from this chapter.", "Write the concept behind each wrong answer in one line."] },
  calc: { hinglish: ["Units aur sign har step pe likho.", "Options se approximate value check karo — elimination se time bachega."], english: ["Write units and signs at every step.", "Estimate the value first and eliminate options."] },
  silly: { hinglish: ["Question do baar padho — 'NOT'/'incorrect' underline karo.", "Answer mark karne se pehle 5 second ruk ke check karo."], english: ["Read the question twice and underline 'NOT' / 'incorrect'.", "Pause for a moment and re-check before marking."] },
  time: { hinglish: ["Ek question pe 2 minute se zyada mat atko — skip karke baad mein aao.", "Formula sheet roz 5 minute revise karo taaki recall fast ho."], english: ["Don't spend over 2 minutes on one question — skip and come back.", "Revise the formula sheet for 5 minutes daily for faster recall."] },
};

// Rule-based coach from the same facts (AI off / over budget / failed / memory off).
export function ruleGrowth(f, lang = "english") {
  const low = f.confidence === "low";
  const weak = low ? [] : f.weak.slice(0, 3);
  const plan = [];
  for (let i = 0; i < 7; i++) {
    const c = weak[i % Math.max(1, weak.length)];
    if (i === 6) plan.push(H(lang, "Ek full mock do aur Mistake Notebook ke due questions redo karo.", "Take one full mock and redo the due Mistake Notebook questions."));
    else if (c) plan.push(H(lang, `${c.chapter}: OneShot revise karo + 10 PYQs, galat wale Mistake Notebook mein.`, `${c.chapter}: revise the OneShot + 10 PYQs; wrong ones go to the Mistake Notebook.`));
    else plan.push(H(lang, "Ek chapter test do (kisi bhi chapter ka) aur galtiyan dekho.", "Take one chapter test (any chapter) and review your mistakes."));
  }
  return {
    lowData: low ? LOW_DATA_NOTE[lang] : "",
    strong: low ? [] : f.strong.map((c) => ({ chapter: c.chapter, note: H(lang, `${c.answered} questions mein ${c.accuracy}% accuracy — strong hai.`, `${c.accuracy}% accuracy over ${c.answered} questions.`) })),
    weak: weak.map((c) => ({
      chapter: c.chapter, pattern: c.pattern ?? "concept",
      why: H(lang, `${c.answered} questions mein ${c.accuracy}% accuracy, ${c.negativeMarks} negative marks.`, `${c.accuracy}% accuracy over ${c.answered} questions, ${c.negativeMarks} negative marks.`),
      fixes: FIX[c.pattern ?? "concept"][lang === "hinglish" ? "hinglish" : "english"],
    })),
    plan,
    nudge: nudgeLine(f, lang),
    progress: f.trends.slice(0, 3).map((t) => progressLine(t, lang)),
  };
}
