// Pre-launch audit, 27 Dec 2026: AI mentor, coach and numbers.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import http from "node:http";
import mongoose from "mongoose";
import { connectTestDb, disconnectTestDb } from "./helpers.js";
import { env } from "../config/env.js";
import Question from "../models/Question.js";
import TestAttempt from "../models/TestAttempt.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AiDaily from "../models/AiDaily.js";
import { streamResponse } from "../services/ai/openaiClient.js";
import { detectDistress } from "../services/ai/persona.js";
import { findVerified, verifiedBlock, _resetVerifiedIndex } from "../services/verifiedAnswers.js";
import { examLine } from "../services/studyProfile.js";
import { computeFacts } from "../services/growthCoach/facts.js";
import { recordMistakes } from "../services/mistakes.js";
import { takeDistressReply, DISTRESS_AI_PER_DAY } from "../services/ai/quota.js";
import { checkMonthlyCap, reserveSpend, _resetCapCache } from "../services/ai/monthlyCap.js";
import { speakable } from "../services/ai/tts.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([Question, TestAttempt, MistakeEntry, AiDaily].map((M) => M.deleteMany({}))); _resetVerifiedIndex(); _resetCapCache(); });
afterEach(() => vi.useRealTimers());
const uid = () => new mongoose.Types.ObjectId();

describe("long answers", () => {
  it("a stream that is still sending after 20 s is not cut", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const send = (r, o) => r.write(`data: ${JSON.stringify(o)}\n\n`);
    let reply; const server = http.createServer((q, r) => { reply = r; r.writeHead(200, { "Content-Type": "text/event-stream" }); send(r, { type: "response.output_text.delta", delta: "one " }); });
    await new Promise((r) => server.listen(0, r));
    const before = env.OPENAI_BASE_URL; env.OPENAI_BASE_URL = `http://127.0.0.1:${server.address().port}`;
    try {
      const it = streamResponse({ model: "m", input: [{ role: "user", content: "hi" }] });
      expect((await it.next()).value.text).toBe("one ");
      const second = it.next();
      await vi.advanceTimersByTimeAsync(25_000);             // 25 s in, still inside the 40 s idle limit
      send(reply, { type: "response.output_text.delta", delta: "two" }); send(reply, { type: "response.completed", response: {} }); reply.end();
      expect((await second).value.text).toBe("two");
      expect((await it.next()).value.type).toBe("done");
    } finally { env.OPENAI_BASE_URL = before; server.close(); }
  });
});

describe("distress check", () => {
  it("syllabus words are not distress; real distress still is", () => {
    for (const t of ["Why are lysosomes called suicidal bags of the cell?", "Explain suicide inhibitors with an example", "What is cellular suicide (apoptosis)?"]) expect(detectDistress(t), t).toBe(false);
    for (const t of ["I am feeling suicidal", "suicidal bags, but honestly I want to die", "thinking about suicide", "suicide karna hai", "marna chahta hu"]) expect(detectDistress(t), t).toBe(true);
  });
  it("the phrase doesn't unlock unlimited AI", async () => {
    const id = uid(); const got = [];
    for (let i = 0; i < DISTRESS_AI_PER_DAY + 2; i += 1) got.push(await takeDistressReply(id));
    expect(got.filter(Boolean)).toHaveLength(DISTRESS_AI_PER_DAY);
  });
});

describe("verified answers", () => {
  const q = { examMode: "NEET", subject: "Biology", chapter: "Cell: The Unit of Life", difficulty: "tough", questionText: "Which of the following statements about mitochondria ribosomes membranes and cristae is correct for eukaryotic cells?",
    options: ["Alpha text", "Beta text", "Gamma text", "Delta text"], correctIndex: 1, explanation: "x" };
  it("never sends a bank option letter (options are shuffled per student)", async () => {
    await Question.create(q);
    const block = verifiedBlock(await findVerified(q.questionText, "NEET"));
    expect(block).toContain("Beta text");
    expect(block).not.toMatch(/option \(?[A-D]\)?\b/);
  });
  it("a NOT-correct version doesn't match the correct version's key", async () => {
    await Question.create(q);
    expect(await findVerified(q.questionText.replace("is correct", "is NOT correct"), "NEET")).toBeNull();
  });
});

describe("numbers shown to the student", () => {
  it("the day before the exam says 1 day left, from midnight to midnight IST", () => {
    const left = (iso) => Number(/(\d+) days? left/.exec(examLine({ examMode: "JEE" }, new Date(iso)))[1]);
    const exam = left("2027-01-01T06:30:00Z");
    expect(left("2027-01-01T18:29:00Z")).toBe(exam);          // 23:59 IST
    expect(left("2027-01-01T18:31:00Z")).toBe(exam - 1);      // 00:01 IST
  });
  it("revision days in the last 14 never exceed 14", () => {
    const now = new Date("2026-12-27T12:00:00Z");
    const attempts = Array.from({ length: 20 }, (_, i) => ({ mode: "revision", subject: "Physics", submittedAt: new Date(now.getTime() - i * 86_400_000 + 3600_000 * (i ? 1 : 0)), questions: [{ subject: "Physics", chapter: "Kinematics", selectedIndex: 1, correctIndex: 1 }] }));
    expect(computeFacts(attempts, [], { now }).revision.daysLast14).toBe(14);
  });
  it("two pages opening one result together count a mistake once", async () => {
    const userId = uid();
    const a = await TestAttempt.create({ userId, examMode: "NEET", subject: "Physics", chapter: "x", mode: "test", status: "submitted", totalQuestions: 1, submittedAt: new Date(),
      questions: [{ questionId: uid(), subject: "Physics", chapter: "x", type: "mcq", questionText: "q", options: ["a", "b", "c", "d"], correctIndex: 1, selectedIndex: 2 }] });
    const copy = a.toObject();
    await Promise.all([recordMistakes(copy), recordMistakes(copy), recordMistakes(copy)]);
    expect((await MistakeEntry.findOne({ userId }).lean()).wrongCount).toBe(1);
  });
});

describe("voice", () => {
  it("parallel requests can't pass the monthly cap together", async () => {
    const user = { id: String(uid()), plan: "elite" };
    await Promise.all(Array.from({ length: 30 }, () => checkMonthlyCap(user)));
    expect(Array.from({ length: 30 }, () => reserveSpend(user, 7.6)).filter(Boolean)).toHaveLength(13);   // 13 × 7.6 = 98.8 ≤ 100
  });
  it("a long run of spaces doesn't freeze the server", () => {
    const t = Date.now(); speakable(`a${" ".repeat(19_990)}a`);
    expect(Date.now() - t).toBeLessThan(150);
  });
});
