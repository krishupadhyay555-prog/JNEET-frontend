import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";

vi.hoisted(() => {
  process.env.OPENAI_API_KEY = "sk-test-not-real";
  process.env.AI_MODEL_FALLBACK = "";
  process.env.AI_NEW_ACCOUNT_DAILY = "5";
});

import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AiUsage from "../models/AiUsage.js";
import AiDaily from "../models/AiDaily.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { _resetBudgetCache } from "../services/ai/budget.js";
import { _resetProfileCache, formatProfile, PROFILE_MAX_CHARS } from "../services/studyProfile.js";
import { collectStudyHistory, countRows } from "../services/studyHistory.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const realFetch = globalThis.fetch;
let calls;
function sse(events) {
  const enc = new TextEncoder();
  return new Response(new ReadableStream({
    start(c) { for (const e of events) c.enqueue(enc.encode(`data: ${JSON.stringify(e)}\n\n`)); c.close(); },
  }), { status: 200, headers: { "Content-Type": "text/event-stream" } });
}
const ask = (c, prompt) => c.post("/api/ai/ask").send({ prompt }).buffer(true).parse((res, cb) => {
  let d = ""; res.on("data", (x) => (d += x)); res.on("end", () => cb(null, d));
});

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), AllIndiaMock.deleteMany({}), MistakeEntry.deleteMany({}), AiUsage.deleteMany({}), AiDaily.deleteMany({})]);
  clearMailbox(); _resetBudgetCache(); _resetProfileCache(); calls = [];
  globalThis.fetch = vi.fn(async (url, init) => {
    if (!String(url).includes("/responses")) return realFetch(url, init);
    calls.push(JSON.parse(init.body));
    return sse([
      { type: "response.output_text.delta", delta: "ok" },
      { type: "response.completed", response: { usage: { input_tokens: 10, output_tokens: 5 } } },
    ]);
  });
});
afterEach(() => { globalThis.fetch = realFetch; });

// q(subject, chapter, result): "r" right, "w" wrong, "s" skipped, "nr"/"nw" numeric right/wrong
function q(subject, chapter, r, timeSpentSec = 60) {
  const numeric = r.startsWith("n");
  const res = numeric ? r.slice(1) : r;
  return {
    questionId: new (TestAttempt.base.Types.ObjectId)(), subject, chapter, type: numeric ? "numeric" : "mcq",
    questionText: "x", options: numeric ? [] : ["a", "b", "c", "d"], correctIndex: numeric ? 0 : 2,
    selectedIndex: res === "r" ? (numeric ? 0 : 2) : res === "w" ? 1 : null, timeSpentSec,
  };
}
async function attempt(userId, questions, extra = {}) {
  return TestAttempt.create({
    userId, examMode: "NEET", subject: "All Subjects", chapter: "NEET Full Test", mode: "test",
    questions, totalQuestions: questions.length, maxMarks: questions.length * 4, status: "submitted",
    submittedAt: new Date(Date.now() - 3600_000), ...extra,
  });
}

describe("countRows — strict NTA marking", () => {
  it("+4 right, −1 wrong, 0 skipped, numericals the same", () => {
    const t = countRows([q("Physics", "A", "r"), q("Physics", "A", "w"), q("Physics", "A", "s"), q("Physics", "A", "nr"), q("Physics", "A", "nw")]);
    expect(t).toMatchObject({ correct: 2, wrong: 2, skipped: 1, marks: 6, accuracy: 50 });
  });
});

describe("study profile", () => {
  it("mentions often-skipped chapters gently, never as mistakes", () => {
    const t = formatProfile({ attemptCount: 1, mocks: [], chapterTests: 1, revisionSessions: 0, revisionLast7: 0, weak: [], strong: [],
      skippedOften: [{ subject: "Physics", chapter: "Optics", skipped: 5, total: 10 }], mistakes: { open: 0, recent: [] } });
    expect(t).toMatch(/Often skipped \(not wrong/);
    expect(t).toMatch(/never pressure/);
    expect(t).toMatch(/Physics – Optics 5\/10 skipped/);
  });

  it("is empty for a student with no data", () => {
    expect(formatProfile({ attemptCount: 0, mistakes: { open: 0 } })).toBe("");
  });

  it("goes to the AI after the fixed prompt with exact numbers and no personal data", async () => {
    const { c, body } = await signedInClient({ name: "Riya Sharma" });
    const user = await User.findOne({ email: body.email });
    const rows = [
      ...Array.from({ length: 3 }, () => q("Physics", "Thermodynamics", "r")),
      ...Array.from({ length: 5 }, () => q("Physics", "Thermodynamics", "w")),
      ...Array.from({ length: 8 }, () => q("Biology", "Cell Cycle", "r")),
      q("Chemistry", "Equilibrium", "s"),
    ];
    await attempt(user._id, rows);
    await MistakeEntry.create({ userId: user._id, examMode: "NEET", key: "bank:1", subject: "Physics", chapter: "Thermodynamics", q: {}, wrongCount: 2, nextReviewAt: new Date(Date.now() - 1000) });

    await ask(c, "How do I improve?");
    const ins = calls.at(-1).instructions;
    expect(ins.indexOf("JNEET+ AI Mentor")).toBeLessThan(ins.indexOf("STUDENT'S STUDY RECORD"));
    expect(ins).toContain("Physics – Thermodynamics 38% (5 wrong)");   // 3/8 = 37.5 → 38
    expect(ins).toContain("39/68");   // 11 right ×4 − 5 wrong = 39 of 17×4
    expect(ins).toContain("Mistake Notebook: 1 open, 1 due for review, 1 got wrong 2+ times");
    expect(ins).not.toContain("Riya");
    expect(ins).not.toContain(body.email);
    expect(ins).not.toContain(body.dateOfBirth);
  });

  it("is not sent when the student turns AI memory off", async () => {
    const { c, body } = await signedInClient();
    const user = await User.findOne({ email: body.email });
    await attempt(user._id, Array.from({ length: 6 }, () => q("Physics", "Optics", "w")));
    const r = await c.patch("/api/user/preferences").send({ aiMemory: false });
    expect(r.status).toBe(200);
    expect(r.body.student.aiMemory).toBe(false);
    await ask(c, "hi");
    expect(calls.at(-1).instructions).not.toContain("STUDY RECORD");
  });

  it("hides everything while the student's All-India Mock is open, and counts it after close", async () => {
    const { body } = await signedInClient();
    const user = await User.findOne({ email: body.email });
    const now = new Date();
    const mock = await AllIndiaMock.create({ weekKey: "2026-11-29", title: "t", examMode: "NEET", opensAt: new Date(now - 3600_000), lastStartAt: now, closesAt: new Date(now.getTime() + 3600_000), durationMinutes: 200, maxMarks: 720 });
    await attempt(user._id, Array.from({ length: 6 }, () => q("Physics", "Optics", "w")), { allIndiaMockId: mock._id, startedAt: new Date(now - 1800_000) });
    const open = await collectStudyHistory(user._id, "NEET", { now });
    expect(open.attemptCount).toBe(0);
    const later = await collectStudyHistory(user._id, "NEET", { now: new Date(now.getTime() + 2 * 3600_000) });
    expect(later.attemptCount).toBe(1);
    expect(later.mocks[0].allIndia).toBe(true);
  });

  it("stays under the size limit", () => {
    const chap = (i) => ({ subject: "Physics", chapter: `Chapter number ${i} with a long name`, accuracy: 10, wrong: 9, correct: 1 });
    const h = { attemptCount: 9, chapterTests: 1, revisionSessions: 1, revisionLast7: 1,
      mocks: Array.from({ length: 6 }, () => ({ at: new Date(), marks: 100, max: 720, accuracy: 50, wrong: 9, skipped: 9 })),
      weak: Array.from({ length: 6 }, (_, i) => chap(i)), strong: [],
      mistakes: { open: 3, due: 1, repeat: 1, topChapters: Array.from({ length: 5 }, (_, i) => chap(i)) } };
    expect(formatProfile(h).length).toBeLessThanOrEqual(PROFILE_MAX_CHARS);
  });
});

describe("AI coach context — always fresh, exam-aware (audit 21 Dec 2026)", () => {
  it("uses the new test immediately (no 5-min stale cache) and lists the student's own recent mistakes", async () => {
    const { c, body } = await signedInClient();
    const user = await User.findOne({ email: body.email });
    await attempt(user._id, Array.from({ length: 8 }, () => q("Biology", "Cell Cycle", "r")));
    await ask(c, "hi");
    expect(calls.at(-1).instructions).not.toContain("Optics");
    // New test + a new mistake, seconds later: the next chat must see both.
    await attempt(user._id, Array.from({ length: 6 }, () => q("Physics", "Optics", "w")));
    await MistakeEntry.create({ userId: user._id, examMode: "NEET", key: "bank:opt1", subject: "Physics", chapter: "Optics", q: { questionText: "A convex lens of focal length 20 cm forms an image" }, wrongCount: 2, nextReviewAt: new Date() });
    await ask(c, "hi again");
    const ins = calls.at(-1).instructions;
    expect(ins).toContain("Optics");
    expect(ins).toContain("A convex lens of focal length 20 cm");
    expect(ins).toMatch(/Exam: NEET UG — target NEET 20\d\d.*\d+ days? left/);
  });

  it("examLine counts days to the student's target in IST and separates JEE", async () => {
    const { examLine } = await import("../services/studyProfile.js");
    const now = new Date("2027-01-12T03:30:00.000Z");
    const { getTargetExamOption } = await import("../config/targetExams.js");
    const days = Math.ceil((new Date(getTargetExamOption("JEE_MAIN_2027").date) - now) / 86_400_000);
    expect(examLine({ examMode: "JEE", targetExam: "JEE_MAIN_2027" }, now)).toBe(`Exam: JEE Main — target JEE Main 2027 (Session 1), ${days} days left.`);
    expect(examLine({ examMode: "NEET", targetExam: "JEE_MAIN_2027" }, now)).toContain("Exam: NEET UG — target NEET 2027");
  });

  it("persona teaches as a coach: diagnose → explain → practice → check, using the study record", async () => {
    const { buildSystemPrompt } = await import("../services/ai/persona.js");
    const p = buildSystemPrompt({ examMode: "JEE" });
    expect(p).toMatch(/diagnose[\s\S]*explain[\s\S]*practice question[\s\S]*check/);
    expect(p).toContain("past mistake");
  });
});
