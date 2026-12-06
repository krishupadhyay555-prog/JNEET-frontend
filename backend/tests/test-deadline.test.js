// Server-side deadline (founder decision 6 Dec 2026):
// All-India: startedAt + duration + 2 min; after it only answers the server
// autosaved before the deadline count. Practice mock: late submit kept,
// marked late, left out of trends.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { leaderboard, _resetLeaderboardCache } from "../services/allIndiaMock.js";
import { analyseAttempt } from "../services/testAnalysis.js";
import { collectStudyHistory } from "../services/studyHistory.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), AllIndiaMock.deleteMany({})]); _resetLeaderboardCache(); });

const MIN = 60_000;
const mcq = () => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter: "Optics", type: "mcq", questionText: "q", options: ["a", "b", "c", "d"], correctIndex: 2 });
const num = () => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter: "Optics", type: "numeric", questionText: "n", options: [], correctIndex: 0, answers: ["12"] });
const allRight = (att) => att.questions.map((q) => (q.type === "numeric"
  ? { questionId: String(q.questionId), selectedIndex: null, textAnswer: "12" }
  : { questionId: String(q.questionId), selectedIndex: 2 }));

async function setup({ allIndia = false, startedMinAgo = 10 } = {}) {
  const s = await signedInClient();
  const user = await User.findOne({ email: s.body.email });
  let mock = null;
  if (allIndia) {
    const now = Date.now();
    mock = await AllIndiaMock.create({ examMode: "NEET", weekKey: "2026-12-06", title: "t", opensAt: new Date(now - 300 * MIN), lastStartAt: new Date(now + 60 * MIN), closesAt: new Date(now + 260 * MIN), durationMinutes: 200, maxMarks: 12 });
  }
  const att = await TestAttempt.create({ userId: user._id, examMode: "NEET", subject: "All Subjects", chapter: "NEET Full Test", mode: "test",
    questions: [mcq(), mcq(), num()], totalQuestions: 3, maxMarks: 12, durationMinutes: 200, startedAt: new Date(Date.now() - startedMinAgo * MIN),
    ...(mock ? { allIndiaMockId: mock._id } : {}) });
  return { ...s, user, att, mock };
}
const age = (att, minAgo) => TestAttempt.updateOne({ _id: att._id }, { $set: { startedAt: new Date(Date.now() - minAgo * MIN) } });

describe("All-India deadline", () => {
  it("on time (inside 2 min grace): scores what was submitted", async () => {
    const { c, att } = await setup({ allIndia: true, startedMinAgo: 201 });
    const r = await c.post(`/api/test/${att._id}/submit`).send({ answers: allRight(att) });
    expect(r.status).toBe(200);
    expect(r.body.attempt).toMatchObject({ marksObtained: 12, scoredFromAutosave: false, late: false });
  });

  it("after the deadline: only answers autosaved before it count; saves after it are refused", async () => {
    const { c, att, mock, user } = await setup({ allIndia: true, startedMinAgo: 100 });
    const q = att.questions;
    // autosave in time: Q1 right, Q2 wrong, numeric right
    const saved = await c.post(`/api/test/${att._id}/save`).send({ answers: [
      { questionId: String(q[0].questionId), selectedIndex: 2 }, { questionId: String(q[1].questionId), selectedIndex: 0 },
      { questionId: String(q[2].questionId), selectedIndex: null, textAnswer: "12" }] });
    expect(saved.status).toBe(200);
    await age(att, 203);                                   // 200 min + 3 min > 2 min grace
    const tooLate = await c.post(`/api/test/${att._id}/save`).send({ answers: allRight(att) });
    expect(tooLate.status).toBe(409);
    expect(tooLate.body.code).toBe("TIME_OVER");
    const r = await c.post(`/api/test/${att._id}/submit`).send({ answers: allRight(att) });   // tries to sneak Q2 right
    expect(r.status).toBe(200);
    expect(r.body.attempt).toMatchObject({ correctCount: 2, wrongCount: 1, marksObtained: 7, scoredFromAutosave: true });
    expect(r.body.attempt.questions).toBeUndefined();     // key still hidden while the mock is open
    const lb = await leaderboard(await AllIndiaMock.findById(mock._id).lean(), user._id, new Date(Date.now() + 300 * MIN));
    expect(lb.top[0]).toMatchObject({ marks: 7, minutes: 200, you: true });
  });

  it("after the deadline with nothing saved: scores zero answered", async () => {
    const { c, att } = await setup({ allIndia: true, startedMinAgo: 230 });
    const r = await c.post(`/api/test/${att._id}/submit`).send({ answers: allRight(att) });
    expect(r.body.attempt).toMatchObject({ correctCount: 0, unattemptedCount: 3, marksObtained: 0, scoredFromAutosave: true });
  });
});

describe("Practice mock deadline", () => {
  it("late submit is kept but marked late and left out of trends", async () => {
    const { c, att, user } = await setup({ startedMinAgo: 260 });
    const onTime = await setup({ startedMinAgo: 30 });
    await TestAttempt.updateOne({ _id: onTime.att._id }, { $set: { userId: user._id } });
    const r = await c.post(`/api/test/${att._id}/submit`).send({ answers: allRight(att) });
    expect(r.status).toBe(200);
    expect(r.body.attempt).toMatchObject({ marksObtained: 12, late: true, scoredFromAutosave: false });
    const ok = await c.post(`/api/test/${onTime.att._id}/submit`).send({ answers: allRight(onTime.att) });
    expect(ok.body.attempt.late).toBe(false);

    const history = await collectStudyHistory(user._id, "NEET");
    expect(history.mocks).toHaveLength(1);
    const a = await analyseAttempt(await TestAttempt.findById(onTime.att._id).lean());
    expect(a.trend).toHaveLength(1);
  });

  it("chapter tests have no timer, so never late", async () => {
    const { c, att } = await setup({ startedMinAgo: 900 });
    await TestAttempt.updateOne({ _id: att._id }, { $set: { durationMinutes: null } });
    const r = await c.post(`/api/test/${att._id}/submit`).send({ answers: allRight(att) });
    expect(r.body.attempt.late).toBe(false);
  });
});
