// ============================================================
//  JNEET+ AI — tests/growth-coach.test.js  (12 Dec 2026)
//  Growth Coach: low-data case, strong/weak split, trend math, validation
//  drops fake numbers/answers, rule fallback with AI off, memory OFF,
//  1 AI call per day per language, chat facts block.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
vi.hoisted(() => { process.env.OPENAI_API_KEY = "sk-test-not-real"; });

import mongoose from "mongoose";
import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import MistakeEntry from "../models/MistakeEntry.js";
import GrowthCoach from "../models/GrowthCoach.js";
import AiUsage from "../models/AiUsage.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { _resetBudgetCache } from "../services/ai/budget.js";
import { _resetCapCache } from "../services/ai/monthlyCap.js";
import { computeFacts, _resetFactsCache } from "../services/growthCoach/facts.js";
import { validateGrowth, ruleGrowth } from "../services/growthCoach/validate.js";
import { growthBlockForChat } from "../services/growthCoach/index.js";
import { LOW_DATA_NOTE } from "../services/growthCoach/prompt.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const realFetch = globalThis.fetch;
let calls; let reply;
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), MistakeEntry.deleteMany({}), GrowthCoach.deleteMany({}), AiUsage.deleteMany({})]);
  clearMailbox(); _resetBudgetCache(); _resetCapCache(); _resetFactsCache(); calls = 0;
  reply = {
    strong: [{ chapter: "Kinematics", note: "90% accuracy, great." }, { chapter: "Optics", note: "made up" }],
    weak: [{ chapter: "Thermodynamics", why: "Accuracy is 25%. You lost 999 marks here.", fixes: ["Write units at each step.", "The answer is option (b) for Q3.", "Do 10 PYQs daily."] }],
    plan: ["Day 1: Thermodynamics OneShot.", "2", "3", "4", "5", "6", "7"].map((t, i) => (i ? `Do 10 PYQs, set ${i}.` : t)),
    nudge: "You revised on 3 days. You will surely get 650 marks!",
    progress: [{ chapter: "Thermodynamics", text: "Went from 1% to 99%." }],
  };
  globalThis.fetch = vi.fn(async (url, init) => {
    if (!String(url).includes("/responses")) return realFetch(url, init);
    calls += 1;
    return new Response(JSON.stringify({ output_text: JSON.stringify(reply), usage: { input_tokens: 900, output_tokens: 300 } }), { status: 200, headers: { "Content-Type": "application/json" } });
  });
});
afterEach(() => { globalThis.fetch = realFetch; });

const DAY = 86_400_000;
const NOW = new Date("2026-12-12T12:00:00Z");
const q = (subject, chapter, right, timeSpentSec = 60) => ({ questionId: new mongoose.Types.ObjectId(), subject, chapter, type: "mcq", questionText: "x", options: ["a", "b", "c", "d"], correctIndex: 2, selectedIndex: right ? 2 : 1, timeSpentSec });
const rows = (subject, chapter, right, wrong, t) => [...Array(right).fill(0).map(() => q(subject, chapter, true, t)), ...Array(wrong).fill(0).map(() => q(subject, chapter, false, t))];
const att = (daysAgo, questions, mode = "test") => ({ mode, subject: "Physics", chapter: "x", submittedAt: new Date(NOW.getTime() - daysAgo * DAY), questions });

// 4 attempts: Kinematics strong (18/20), Thermodynamics weak (5/20), Optics thin (3 Qs)
const richAttempts = () => [
  att(20, [...rows("Physics", "Thermodynamics", 1, 9), ...rows("Physics", "Kinematics", 9, 1)]),
  att(16, [...rows("Physics", "Kinematics", 9, 1), ...rows("Physics", "Optics", 1, 2)]),
  att(5, rows("Physics", "Thermodynamics", 2, 3), "revision"),
  att(1, rows("Physics", "Thermodynamics", 2, 3), "revision"),
];

describe("facts.js", () => {
  it("low data: < 3 attempts → low confidence, nothing named strong/weak, polite note", () => {
    const f = computeFacts([att(1, rows("Physics", "Kinematics", 1, 9))], [], { now: NOW });
    expect(f.confidence).toBe("low");
    expect(f.weak).toHaveLength(0); expect(f.strong).toHaveLength(0);
    const r = ruleGrowth(f, "hinglish");
    expect(r.lowData).toBe(LOW_DATA_NOTE.hinglish);
    expect(r.weak).toHaveLength(0);
    expect(validateGrowth(reply, f, "hinglish").weak).toHaveLength(0);
  });

  it("strong/weak split only for chapters with ≥ 15 answered; counts per source; strict +4/−1", () => {
    const f = computeFacts(richAttempts(), [{ subject: "Physics", chapter: "Thermodynamics", wrongCount: 2 }], { now: NOW });
    expect(f.confidence).toBe("ok");
    expect(f.strong.map((c) => c.chapter)).toEqual(["Kinematics"]);
    expect(f.weak.map((c) => c.chapter)).toEqual(["Thermodynamics"]);
    expect(f.weak[0]).toMatchObject({ answered: 20, accuracy: 25, negativeMarks: 15, marks: 5 * 4 - 15, repeatMistakes: 1 });
    expect(f.chapters.find((c) => c.chapter === "Optics")).toBeUndefined();
    expect(f.totals.bySource).toMatchObject({ chapterTest: 2, revision: 2 });
    expect(f.repeatedTopics[0]).toMatchObject({ chapter: "Thermodynamics", repeatMistakes: 1 });
  });

  it("trend: accuracy 14+ days ago vs last 14 days; revision days + streak", () => {
    const f = computeFacts(richAttempts(), [], { now: NOW });
    const t = f.trends.find((x) => x.chapter === "Thermodynamics");
    expect(t).toMatchObject({ before: 10, now: 40, days: 14 });          // 1/10 → 4/10
    expect(f.revision.daysLast14).toBe(2);
    expect(f.revision.streak).toBe(1);                                     // yesterday counts while today is still empty
    const f2 = computeFacts([...richAttempts(), att(0, rows("Physics", "Kinematics", 1, 0), "revision")], [], { now: NOW });
    expect(f2.revision.streak).toBe(2);                                    // today + yesterday
  });

  it("mistake pattern: slow wrong answers → time; fast → silly", () => {
    const slow = computeFacts([att(1, [...rows("Physics", "A", 20, 0, 60), ...rows("Physics", "B", 5, 12, 200)]), att(2, []), att(3, [])], [], { now: NOW });
    expect(slow.weak[0]).toMatchObject({ chapter: "B", pattern: "time" });
    const fast = computeFacts([att(1, [...rows("Physics", "A", 20, 0, 60), ...rows("Physics", "B", 5, 12, 10)]), att(2, []), att(3, [])], [], { now: NOW });
    expect(fast.weak[0].pattern).toBe("silly");
  });
});

describe("validate.js", () => {
  it("drops fake numbers, unknown chapters, answers, marks promises; progress from our numbers", () => {
    const f = computeFacts(richAttempts(), [], { now: NOW });
    const v = validateGrowth(reply, f, "english");
    expect(v.strong.map((s) => s.chapter)).toEqual(["Kinematics"]);        // Optics (not in facts) dropped
    expect(JSON.stringify(v)).not.toMatch(/999|650|option \(b\)|surely/);
    expect(v.weak[0].why).toBe("Accuracy is 25%.");
    expect(v.weak[0].fixes).toEqual(["Write units at each step.", "Do 10 PYQs daily."]);
    expect(v.progress[0].text).toBe("Thermodynamics: 10% 14 days ago, 40% now");
    expect(v.plan).toHaveLength(7);
    expect(v.nudge).not.toMatch(/650/);
  });
});

describe("GET /api/growth-coach", () => {
  const seed = async (student) => {
    const userId = student.id ?? student._id;
    await TestAttempt.insertMany(richAttempts().map((a) => ({ ...a, submittedAt: new Date(Date.now() - (NOW - a.submittedAt)), userId, examMode: "NEET", status: "submitted", maxMarks: a.questions.length * 4, totalQuestions: a.questions.length })));
    return userId;
  };

  it("AI on: one call per day per language (cached), validated, usage logged", async () => {
    const { c, student } = await signedInClient({ examMode: "NEET" });
    await seed(student);
    const a = await c.get("/api/growth-coach");
    expect(a.body).toMatchObject({ success: true, source: "ai", confidence: "ok" });
    expect(a.body.coach.weak[0].chapter).toBe("Thermodynamics");
    const b = await c.get("/api/growth-coach");
    expect(b.body.source).toBe("ai");
    expect(calls).toBe(1);
    expect(await AiUsage.countDocuments({ kind: "growth" })).toBe(1);
  });

  it("AI off (paused) or AI failing → rule coach from the same facts, never blank", async () => {
    const { c, student } = await signedInClient({ examMode: "NEET" });
    await seed(student);
    process.env.AI_PAUSED = "true";
    try {
      const r = await c.get("/api/growth-coach");
      expect(r.body.source).toBe("rules");
      expect(r.body.coach.weak[0].chapter).toBe("Thermodynamics");
      expect(r.body.coach.plan).toHaveLength(7);
    } finally { delete process.env.AI_PAUSED; }
    globalThis.fetch = vi.fn(async (url, init) => (String(url).includes("/responses") ? new Response("{}", { status: 500 }) : realFetch(url, init)));
    const r2 = await c.get("/api/growth-coach");
    expect(r2.body.source).toBe("rules");
  });

  it("AI memory OFF → no AI call, no chat facts block; rule coach still shown", async () => {
    const { c, student } = await signedInClient({ examMode: "NEET" });
    const userId = await seed(student);
    await User.updateOne({ _id: userId }, { aiMemory: false });
    const r = await c.get("/api/growth-coach");
    expect(r.body).toMatchObject({ source: "rules", memoryOff: true });
    expect(calls).toBe(0);
    expect(await growthBlockForChat({ id: userId, examMode: "NEET", aiMemory: false })).toBe("");
    const block = await growthBlockForChat({ id: userId, examMode: "NEET", aiMemory: true });
    expect(block).toMatch(/Thermodynamics/);
    expect(block).not.toMatch(/@|name/i);
  });
});
