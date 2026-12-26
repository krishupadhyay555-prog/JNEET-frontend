import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";

vi.hoisted(() => { process.env.OPENAI_API_KEY = "sk-test-not-real"; process.env.AI_MODEL_FALLBACK = ""; process.env.AI_NEW_ACCOUNT_DAILY = "5"; });

import User from "../models/User.js";
import Question from "../models/Question.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import AiUsage from "../models/AiUsage.js";
import AiDaily from "../models/AiDaily.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { _resetBudgetCache } from "../services/ai/budget.js";
import { _resetVerifiedIndex, findVerified, tokens } from "../services/verifiedAnswers.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const realFetch = globalThis.fetch;
let calls;
const sse = (events) => new Response(new ReadableStream({ start(c) { const e = new TextEncoder(); for (const x of events) c.enqueue(e.encode(`data: ${JSON.stringify(x)}\n\n`)); c.close(); } }), { status: 200, headers: { "Content-Type": "text/event-stream" } });
const ask = (c, prompt) => c.post("/api/ai/ask").send({ prompt }).buffer(true).parse((res, cb) => { let d = ""; res.on("data", (x) => (d += x)); res.on("end", () => cb(null, d)); });

const Q = "A car accelerates uniformly from rest to 20 m/s in 5 seconds. Find the distance covered by the car during this time.";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Question.deleteMany({}), TestAttempt.deleteMany({}), AllIndiaMock.deleteMany({}), AiUsage.deleteMany({}), AiDaily.deleteMany({})]);
  await Question.create({ examMode: "NEET", subject: "Physics", chapter: "Kinematics", difficulty: "easy", questionText: Q,
    options: ["25 m", "50 m", "100 m", "40 m"], correctIndex: 1, explanation: "s = (u+v)t/2 = 50 m" });
  _resetVerifiedIndex(); clearMailbox(); _resetBudgetCache(); calls = [];
  globalThis.fetch = vi.fn(async (url, init) => {
    if (!String(url).includes("/responses")) return realFetch(url, init);
    calls.push(JSON.parse(init.body));
    return sse([{ type: "response.output_text.delta", delta: "ok" }, { type: "response.completed", response: { usage: { input_tokens: 10, output_tokens: 5 } } }]);
  });
});
afterEach(() => { globalThis.fetch = realFetch; });

describe("verified answers", () => {
  it("matches the same question (typed a bit differently), never a changed value", async () => {
    expect(tokens("Find $v^2$ value")).toEqual(["2"]);
    expect((await findVerified(`Please solve: ${Q.toLowerCase()}`, "NEET"))?.correctIndex).toBe(1);
    expect(await findVerified(Q.replace("20 m/s", "30 m/s"), "NEET")).toBeNull();
    expect(await findVerified(Q, "JEE")).toBeNull();
    expect(await findVerified("What is the distance covered by a car?", "NEET")).toBeNull();
  });

  it("tells the AI the official answer (after the fixed prompt)", async () => {
    const { c } = await signedInClient();
    await ask(c, Q);
    const ins = calls.at(-1).instructions;
    expect(ins).toContain("VERIFIED DATA");
    expect(ins).toContain('Official answer: the option that says "50 m"');
    expect(ins.indexOf("JNEET+ AI Mentor")).toBeLessThan(ins.indexOf("VERIFIED DATA"));
  });

  it("while the student's All-India Mock is open: polite pause, no AI call, no doubt used", async () => {
    const { c, body } = await signedInClient();
    const u = await User.findOne({ email: body.email });
    const now = Date.now();
    const mock = await AllIndiaMock.create({ examMode: "NEET", weekKey: "2026-12-06", title: "t", opensAt: new Date(now - 3600e3), lastStartAt: new Date(now + 3600e3), closesAt: new Date(now + 7200e3), durationMinutes: 200, maxMarks: 720 });
    await TestAttempt.create({ userId: u._id, examMode: "NEET", subject: "All Subjects", chapter: "All-India", mode: "test", allIndiaMockId: mock._id, totalQuestions: 1, status: "in-progress", startedAt: new Date(now - 60e3), questions: [] });
    const r = await ask(c, Q);
    expect(r.body).toContain("All-India Mock is open");
    expect(calls.filter((x) => x.stream)).toHaveLength(0);
    expect(await AiDaily.countDocuments()).toBe(0);
  });
});
