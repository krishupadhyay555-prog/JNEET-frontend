// Pre-launch audit, 27 Dec 2026: this week's All-India questions must not be
// handed out with their answers by Revision or practice mocks while it is open.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import User from "../models/User.js";
import Question from "../models/Question.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import { inOpenAllIndia } from "../middleware/allIndiaLock.js";
import { samplePyqChapter, pyqSnapshot, pyqPools, sameNumber } from "../services/pyqPool.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User, Question, TestAttempt, AllIndiaMock].map((M) => M.deleteMany({}))); });

async function openMock(questions, { closed = false } = {}) {
  const now = Date.now();
  return AllIndiaMock.create({
    examMode: "JEE", weekKey: "2026-12-27", title: "JEE Main All-India Mock", durationMinutes: 180, maxMarks: 300,
    opensAt: new Date(now - 3600_000), lastStartAt: new Date(now + 3600_000), closesAt: new Date(closed ? now - 1800_000 : now + 7200_000),
    questions, pyqRefs: questions.map((q) => q.pyqRef).filter(Boolean),
  });
}

describe("All-India questions while the mock is open", () => {
  it("never appear in a chapter Revision (which shows the answer at once)", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const chapterPool = [...pyqPools().JEE.Physics.mcq, ...pyqPools().JEE.Physics.numeric].filter((p) => p.chapter === "Kinematics");
    const inPaper = samplePyqChapter("JEE", "Physics", "Kinematics", chapterPool.length - 5);
    const [bankQ, other] = await Question.insertMany([1, 2].map((n) => ({
      examMode: "JEE", subject: "Physics", chapter: "Kinematics", difficulty: "tough", questionText: `Q${n}?`, options: ["A", "B", "C", "D"], correctIndex: 1, explanation: "x",
    })));
    const bankSnap = { questionId: bankQ._id, source: "bank", subject: "Physics", chapter: "Kinematics", type: "mcq", questionText: "Q1?", options: ["A", "B", "C", "D"], correctIndex: 1 };
    const mock = await openMock([...inPaper.map(pyqSnapshot), bankSnap]);
    const hidden = new Set([...inPaper.map((p) => String(p.id)), String(bankQ._id)]);

    const res = await c.post("/api/test/start").send({ subject: "Physics", chapter: "Kinematics", tough: 2, pyq: 20 });
    expect(res.status).toBe(200);
    expect(res.body.questions.filter((q) => hidden.has(String(q.questionId)))).toEqual([]);
    expect(res.body.questions.some((q) => String(q.questionId) === String(other._id))).toBe(true);
    expect(res.body.totalQuestions).toBe(6);                 // 5 PYQs left + 1 bank question

    // After it closes they are back.
    await AllIndiaMock.updateOne({ _id: mock._id }, { $set: { closesAt: new Date(Date.now() - 1000) } });
    const later = await c.post("/api/test/start").send({ subject: "Physics", chapter: "Kinematics", tough: 2, pyq: 20 });
    expect(later.body.totalQuestions).toBe(22);
  });
});

describe("All-India lock and autosave", () => {
  const mcq = pyqPools().JEE.Physics.mcq.slice(0, 2).map(pyqSnapshot);
  it("stays locked for a student who started at 08:05 until the mock closes at 23:59", async () => {
    const { student } = await signedInClient({ examMode: "JEE" });
    const id = student.id ?? student._id;
    const mock = await openMock(mcq);
    const at = (iso) => new Date(iso);
    await AllIndiaMock.updateOne({ _id: mock._id }, { $set: { closesAt: at("2026-12-27T18:29:59Z") } });
    await TestAttempt.create({ userId: id, examMode: "JEE", subject: "All Subjects", chapter: "x", mode: "test", allIndiaMockId: mock._id,
      questions: mcq, totalQuestions: 2, startedAt: at("2026-12-27T02:35:00Z") });
    expect(await inOpenAllIndia(id, at("2026-12-27T17:00:00Z"))).toBe(true);    // 22:30 IST
    expect(await inOpenAllIndia(id, at("2026-12-27T18:31:00Z"))).toBe(false);
  });
  it("answers saved on one device come back on another", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const mock = await openMock(mcq);
    const { body } = await c.post(`/api/all-india/${mock._id}/start`);
    await c.post(`/api/test/${body.attemptId}/save`).send({ answers: [{ questionId: String(mcq[0].questionId), selectedIndex: 2 }] });
    const got = await c.get(`/api/test/${body.attemptId}`);
    expect(got.body.attempt.questions[0].savedIndex).toBe(2);
    expect(got.body.attempt.questions[1]).not.toHaveProperty("savedIndex");
    expect(got.body.attempt.questions[0]).not.toHaveProperty("correctIndex");
    expect(Math.abs(new Date(got.body.serverNow) - Date.now())).toBeLessThan(5000);
  });
});

describe("Revision after a reload", () => {
  it("an answered or skipped question returns its feedback again instead of a dead end", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const st = await c.post("/api/test/start").send({ subject: "Physics", chapter: "Kinematics", pyq: 2 });
    const q = st.body.questions[0];
    expect((await c.post(`/api/test/${st.body.attemptId}/answer`).send({ questionId: q.questionId, selectedIndex: null })).status).toBe(200);
    const seen = (await c.get(`/api/test/${st.body.attemptId}`)).body.attempt.questions;
    expect(seen[0].revealed).toBe(true);
    expect(seen[1].revealed).toBeUndefined();
    const again = await c.post(`/api/test/${st.body.attemptId}/answer`).send({ questionId: q.questionId, selectedIndex: 1 });
    expect(again.status).toBe(409);
    expect(again.body.feedback).toMatchObject({ skipped: true, isCorrect: false });
    expect(again.body.feedback).toHaveProperty("correctIndex");
  });
});

describe("submit", () => {
  it("a second tap while scoring is not reported as 'already submitted'; a failed save can be retried at once", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const { student } = (await c.get("/api/auth/me")).body;
    const a = await TestAttempt.create({ userId: student.id ?? student._id, examMode: "JEE", subject: "All Subjects", chapter: "x", mode: "test",
      questions: pyqPools().JEE.Physics.mcq.slice(0, 2).map(pyqSnapshot), totalQuestions: 2, submittingAt: new Date() });
    const busy = await c.post(`/api/test/${a._id}/submit`).send({ answers: [{ questionId: "x", selectedIndex: null }] });
    expect(busy.body.code, JSON.stringify(busy.body)).toBe("SUBMITTING");
    await TestAttempt.updateOne({ _id: a._id }, { $set: { submittingAt: null } });
    const spy = vi.spyOn(TestAttempt.prototype, "save").mockRejectedValueOnce(new Error("db blip"));
    expect((await c.post(`/api/test/${a._id}/submit`).send({ answers: [{ questionId: "x", selectedIndex: null }] })).status).toBe(500);
    spy.mockRestore();
    expect((await c.post(`/api/test/${a._id}/submit`).send({ answers: [{ questionId: "x", selectedIndex: null }] })).status).toBe(200);
    expect((await c.post(`/api/test/${a._id}/submit`).send({ answers: [{ questionId: "x", selectedIndex: null }] })).body.code).toBe("ALREADY_SUBMITTED");
  });
});

describe("NTA numerical keys", () => {
  it("every servable key can be matched, ranges included", () => {
    for (const s of Object.values(pyqPools().JEE)) for (const p of s.numeric) {
      const a = p.answers[0];
      expect(sameNumber(String(a).split(" to ")[0], a), `${p.ref}: ${a}`).toBe(true);
    }
    expect(["266", "266.5", "267"].every((v) => sameNumber(v, "266.00 to 267.00"))).toBe(true);
    expect(["265.9", "267.1", "", "abc"].some((v) => sameNumber(v, "266.00 to 267.00"))).toBe(false);
  });
});
