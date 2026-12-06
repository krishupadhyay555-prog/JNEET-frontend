import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";

vi.hoisted(() => { process.env.OPENAI_API_KEY = "sk-test-not-real"; });

import mongoose from "mongoose";
import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AttemptCoach from "../models/AttemptCoach.js";
import AiUsage from "../models/AiUsage.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { _resetBudgetCache } from "../services/ai/budget.js";
import { _resetCapCache } from "../services/ai/monthlyCap.js";
import { validateCoach, keepVerified, buildFacts } from "../services/analysisCoach.js";
import { purgeDeletedAccounts } from "../services/accountPurge.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const realFetch = globalThis.fetch;
let calls; let reply;
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), MistakeEntry.deleteMany({}), AttemptCoach.deleteMany({}), AiUsage.deleteMany({})]);
  clearMailbox(); _resetBudgetCache(); _resetCapCache(); calls = 0;
  reply = { headline: "You scored 39/68. Your rank is 1200.", weakAreas: [{ chapter: "Thermodynamics", reason: "5 wrong answers cost you marks. You spent 999 seconds." }, { chapter: "String Theory", reason: "made up" }],
    thisWeek: [{ chapter: "thermodynamics", task: "Read the OneShot first." }], redo: [4, 5, 99, 1], timeStrategy: "Skip after 2 minutes.", comparison: "Better than before." };
  globalThis.fetch = vi.fn(async (url, init) => {
    if (!String(url).includes("/responses")) return realFetch(url, init);
    calls += 1;
    return new Response(JSON.stringify({ output_text: JSON.stringify(reply), usage: { input_tokens: 900, output_tokens: 300 } }), { status: 200, headers: { "Content-Type": "application/json" } });
  });
});
afterEach(() => { globalThis.fetch = realFetch; });

function q(subject, chapter, r, timeSpentSec = 60) {
  return { questionId: new mongoose.Types.ObjectId(), subject, chapter, type: "mcq", questionText: "x", options: ["a", "b", "c", "d"], correctIndex: 2,
    selectedIndex: r === "r" ? 2 : r === "w" ? 1 : null, timeSpentSec };
}
// Q1–3 right, Q4–8 wrong (Thermodynamics), Q9–16 right (Cell Cycle), Q17 skipped
const rows = () => [
  ...Array.from({ length: 3 }, () => q("Physics", "Thermodynamics", "r")),
  ...Array.from({ length: 5 }, () => q("Physics", "Thermodynamics", "w")),
  ...Array.from({ length: 8 }, () => q("Biology", "Cell Cycle", "r")),
  q("Chemistry", "Equilibrium", "s"),
];
async function eliteWithAttempt(plan = "elite") {
  const { c, body } = await signedInClient();
  const user = await User.findOneAndUpdate({ email: body.email }, { $set: { plan } }, { new: true });
  const att = await TestAttempt.create({ userId: user._id, examMode: "NEET", subject: "All Subjects", chapter: "NEET Full Test", mode: "test",
    questions: rows(), totalQuestions: 17, maxMarks: 68, status: "submitted", submittedAt: new Date() });
  return { c, user, att };
}

describe("coach validation", () => {
  it("drops sentences with numbers that are not in our data", () => {
    expect(keepVerified("You got 39 marks. Rank 1200 is likely.", new Set(["39"]))).toBe("You got 39 marks.");
  });

  it("drops unknown chapters and question numbers", async () => {
    const { att } = await eliteWithAttempt();
    const facts = await buildFacts(att.toObject());
    expect(facts.marks).toBe(39);                       // 11×4 − 5
    const out = validateCoach(reply, facts);
    expect(out.headline).toBe("You scored 39/68.");
    expect(out.weakAreas.map((w) => w.chapter)).toEqual(["Thermodynamics"]);
    expect(out.weakAreas[0].reason).toBe("5 wrong answers cost you marks.");
    expect(out.redo).toEqual([4, 5]);                   // 99 not in test, Q1 was right
    expect(out.timeStrategy).toBe("");                  // "2 minutes" isn't in our numbers
    expect(out.comparison).toBe("");                    // no past mocks
  });
});

describe("GET /api/test/:id/coach", () => {
  it("Elite: one AI call, checked, cached, cost logged", async () => {
    const { c, att } = await eliteWithAttempt();
    const r1 = await c.get(`/api/test/${att._id}/coach`);
    expect(r1.status).toBe(200);
    expect(r1.body.source).toBe("ai");
    expect(r1.body.coach.weakAreas[0].chapter).toBe("Thermodynamics");
    expect(JSON.stringify(r1.body.coach)).not.toContain("1200");
    const r2 = await c.get(`/api/test/${att._id}/coach`);
    expect(r2.body.coach).toEqual(r1.body.coach);
    expect(calls).toBe(1);
    const usage = await AiUsage.find({ kind: "coach" }).lean();
    expect(usage).toHaveLength(1);
    expect(usage[0].costInr).toBeGreaterThan(0);
  });

  it("falls back to the rule coach when the AI reply is broken", async () => {
    const { c, att } = await eliteWithAttempt();
    reply = "not json";
    globalThis.fetch = vi.fn(async (url, init) => String(url).includes("/responses")
      ? new Response(JSON.stringify({ output_text: "not json" }), { status: 200 }) : realFetch(url, init));
    const r = await c.get(`/api/test/${att._id}/coach`);
    expect(r.status).toBe(200);
    expect(r.body.source).toBe("rules");
    expect(r.body.coach.headline).toContain("39/68");
    expect(await AttemptCoach.countDocuments()).toBe(0);
  });

  it("uses rules (no AI call) when the monthly cap is used up", async () => {
    const { c, user, att } = await eliteWithAttempt();
    await AiUsage.create({ userId: user._id, day: new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10), model: "m", costInr: 500 });
    const r = await c.get(`/api/test/${att._id}/coach`);
    expect(r.body.source).toBe("rules");
    expect(calls).toBe(0);
  });

  it("is Elite / pass only and owner only", async () => {
    const { c, att } = await eliteWithAttempt("free");
    expect((await c.get(`/api/test/${att._id}/coach`)).status).toBe(403);
    const other = await signedInClient();
    await User.updateOne({ email: other.body.email }, { $set: { plan: "elite" } });
    expect((await other.c.get(`/api/test/${att._id}/coach`)).status).toBe(404);
  });
});

describe("account purge", () => {
  it("removes the coach cache and Mistake Notebook with the account", async () => {
    const { user, att } = await eliteWithAttempt();
    await AttemptCoach.create({ attemptId: att._id, userId: user._id, lang: "english", coach: {} });
    await MistakeEntry.create({ userId: user._id, examMode: "NEET", key: "bank:1", subject: "P", chapter: "C", q: {}, nextReviewAt: new Date() });
    await User.updateOne({ _id: user._id }, { $set: { deletedAt: new Date(Date.now() - 40 * 86_400_000) } });
    await purgeDeletedAccounts();
    expect(await AttemptCoach.countDocuments({ userId: user._id })).toBe(0);
    expect(await MistakeEntry.countDocuments({ userId: user._id })).toBe(0);
  });
});
