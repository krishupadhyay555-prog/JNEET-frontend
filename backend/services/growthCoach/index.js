// ============================================================
//  JNEET+ AI — services/growthCoach/index.js
//  "Growth Coach": long-term personal coach on top of the per-test coach
//  (analysisCoach.js), AI memory (studyProfile.js) and verified answers.
//    facts.js    — numbers from every source (code only)
//    prompt.js   — persona + output shape, chat facts block
//    validate.js — drop anything not in the facts; rule-based fallback
//  AI: at most 1 call per student per IST day per language, only when the
//  AI is on, not paused, under the daily budget + monthly cap, and the
//  student's AI memory is ON. Otherwise the rule coach (never blank).
//  Hidden while the student's All-India Mock is open (fair rank).
// ============================================================

import AiUsage from "../../models/AiUsage.js";
import GrowthCoach from "../../models/GrowthCoach.js";
import { env } from "../../config/env.js";
import { createResponse } from "../ai/openaiClient.js";
import { estimateCost } from "../ai/prices.js";
import { istDayKey } from "../ai/quota.js";
import { isAiConfigured } from "../ai/index.js";
import { aiPaused, isOverBudget } from "../ai/budget.js";
import { checkMonthlyCap } from "../ai/monthlyCap.js";
import { inOpenAllIndia } from "../../middleware/allIndiaLock.js";
import { getGrowthFacts } from "./facts.js";
import { GROWTH_INSTRUCTIONS, languageLine, factsForModel, growthChatBlock } from "./prompt.js";
import { validateGrowth, ruleGrowth } from "./validate.js";

export { getGrowthFacts } from "./facts.js";

// Founder 12 Dec: English by default; Hinglish only if the student chose it.
const langOf = (user) => (user.studyLanguage === "hinglish" ? "hinglish" : "english");
const inflight = new Map();

async function askModel(facts, lang, user) {
  const model = env.AI_MODEL_ELITE;
  const effort = "low";
  const started = Date.now();
  const base = { userId: user.id, day: istDayKey(), kind: "growth", plan: user.plan, model, effort };
  let r;
  try {
    r = await createResponse({ model, effort, instructions: GROWTH_INSTRUCTIONS, input: [{ role: "user", content: `${languageLine(lang)}\nFACTS:\n${JSON.stringify(factsForModel(facts))}` }], maxOutputTokens: 2500, userId: user.id });
  } catch (err) {
    AiUsage.create({ ...base, status: "error", errorCode: String(err?.status ?? "error"), latencyMs: Date.now() - started }).catch(() => {});
    throw err;
  }
  const cost = estimateCost(model, r.usage);
  await AiUsage.create({
    ...base, status: "ok", inputTokens: r.usage?.inputTokens ?? null, cachedTokens: r.usage?.cachedTokens ?? null,
    outputTokens: r.usage?.outputTokens ?? null, reasoningTokens: r.usage?.reasoningTokens ?? null,
    costUsd: cost.usd, costInr: cost.inr, latencyMs: Date.now() - started,
  }).catch(() => {});
  return { raw: JSON.parse(String(r.text ?? "").replace(/^```(?:json)?\s*|\s*```$/g, "").trim()), model, costInr: cost.inr };
}

async function aiAllowed(user) {
  if (user.aiMemory === false || user.aiLocked) return false;          // memory OFF → no study data to the AI
  if (!isAiConfigured() || aiPaused()) return false;
  if (await isOverBudget()) return false;
  return (await checkMonthlyCap(user)).ok;
}

const MAX_PER_DAY = 3;

/** { source: "ai"|"rules"|"locked", coach, confidence, totals } for the dashboard / result page. */
export async function getGrowthCoach(user, { now = new Date() } = {}) {
  const userId = String(user.id ?? user._id);
  if (await inOpenAllIndia(userId, now)) return { source: "locked", coach: null };
  const lang = langOf(user);
  const facts = await getGrowthFacts(userId, user.examMode, { now });
  const meta = { confidence: facts.confidence, totals: facts.totals, memoryOff: user.aiMemory === false };
  // One coach per exam and day, made again after a new test (at most MAX_PER_DAY times).
  const prefix = `${istDayKey(now)}|${user.examMode}|`;
  const day = `${prefix}${facts.totals.attempts}`;

  if (user.aiMemory !== false) {
    const hit = await GrowthCoach.findOne({ userId, day, lang }).lean();
    if (hit) return { source: "ai", coach: hit.coach, ...meta };
    const today = await GrowthCoach.find({ userId, lang, day: { $gte: prefix, $lt: `${prefix}~` } }).sort({ createdAt: -1 }).limit(MAX_PER_DAY).lean();
    if (today.length >= MAX_PER_DAY) return { source: "ai", coach: today[0].coach, ...meta };
  }
  const k = `${userId}|${day}|${lang}`;
  if (inflight.has(k)) return inflight.get(k);
  const job = (async () => {
    if (facts.totals.attempts > 0 && (await aiAllowed({ ...user, id: userId }))) {
      try {
        const { raw, model, costInr } = await askModel(facts, lang, { ...user, id: userId });
        const coach = validateGrowth(raw, facts, lang);
        await GrowthCoach.updateOne({ userId, day, lang }, { $setOnInsert: { coach, model, costInr } }, { upsert: true });
        return { source: "ai", coach, ...meta };
      } catch (err) {
        console.warn("[growth-coach] AI failed, using rules:", err?.message);
      }
    }
    return { source: "rules", coach: ruleGrowth(facts, lang), ...meta };
  })().finally(() => inflight.delete(k));
  inflight.set(k, job);
  return job;
}

/** Compact facts for the chat system prompt ("" when memory is off / All-India open / no data). */
export async function growthBlockForChat(user, { now = new Date() } = {}) {
  if (!user || user.aiMemory === false) return "";
  const userId = String(user.id ?? user._id);
  if (await inOpenAllIndia(userId, now)) return "";
  return growthChatBlock(await getGrowthFacts(userId, user.examMode, { now }));
}
