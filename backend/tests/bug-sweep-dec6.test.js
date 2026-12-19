// 6 Dec 2026 bug sweep: revision "peek" with an empty answer, parallel
// answers, answer key in "Download my data", parent-email cooldown,
// birthdays in IST.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });
import { mailbox, clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient, client, registerBody, uniqueEmail } from "./helpers.js";
import User from "../models/User.js";
import Question from "../models/Question.js";
import TestAttempt from "../models/TestAttempt.js";
import { calcAge } from "../utils/age.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Question.deleteMany({}), TestAttempt.deleteMany({})]);
  clearMailbox();
});

async function revision() {
  const s = await signedInClient({ examMode: "JEE" });
  await Question.insertMany(Array.from({ length: 3 }, (_, i) => ({ examMode: "JEE", subject: "Physics", chapter: "Kinematics", difficulty: "easy",
    questionText: `Q${i}?`, options: ["A", "B", "C", "D"], correctIndex: 1, explanation: "x" })));
  const r = await s.c.post("/api/test/start").send({ subject: "Physics", chapter: "Kinematics", easy: 3 });
  const att = await TestAttempt.findById(r.body.attemptId).lean();
  return { ...s, id: r.body.attemptId, q0: att.questions[0] };
}

describe("Revision answer lock", () => {
  it("an empty answer (peek at the key) locks the question as skipped", async () => {
    const { c, id, q0 } = await revision();
    const peek = await c.post(`/api/test/${id}/answer`).send({ questionId: String(q0.questionId) });
    expect(peek.status).toBe(200);
    const again = await c.post(`/api/test/${id}/answer`).send({ questionId: String(q0.questionId), selectedIndex: q0.correctIndex });
    expect(again.status).toBe(409);
    const done = await c.post(`/api/test/${id}/submit`).send({ answers: [{ questionId: String(q0.questionId), selectedIndex: q0.correctIndex }] });
    expect(done.body.attempt.correctCount).toBe(0);
    expect(done.body.attempt.unattemptedCount).toBe(3);
  });

  it("two answers at the same time: only one is recorded", async () => {
    const { c, id, q0 } = await revision();
    const send = (i) => c.post(`/api/test/${id}/answer`).send({ questionId: String(q0.questionId), selectedIndex: i });
    const res = await Promise.all([send(0), send(1), send(2), send(3)]);
    expect(res.filter((r) => r.status === 200)).toHaveLength(1);
    expect(res.filter((r) => r.status === 409)).toHaveLength(3);
  });
});

describe("Download my data", () => {
  it("has no answer key for a test still being taken", async () => {
    const { c, id } = await revision();
    const uid = (await TestAttempt.findById(id).lean()).userId;
    const boss = await signedInClient({ email: "boss@example.com" });
    const r = await boss.c.get(`/api/admin/users/${uid}/export`);
    expect(r.status).toBe(200);
    const data = JSON.parse(r.text);
    const a = data.testAttempts.find((x) => String(x._id) === String(id));
    expect(a.questions[0].correctIndex).toBeUndefined();
    expect(a.questions[0].explanation).toBeUndefined();
  });
});

describe("Parent email change", () => {
  it("respects the 5-minute cooldown and can't undo an approval", async () => {
    const c = client();
    const body = registerBody({ dateOfBirth: `${new Date().getFullYear() - 15}-03-03`, parentEmail: uniqueEmail("parent") });
    await c.post("/api/auth/register").send(body);
    await c.post("/api/auth/verify-email").send({ email: body.email, otp: mailbox.verify.get(body.email) });
    const r = await c.patch("/api/consent/parent-email").send({ parentEmail: uniqueEmail("p2") });
    expect(r.status).toBe(429);
    await User.updateOne({ email: body.email }, { $set: { "consent.parentRequestedAt": new Date(Date.now() - 6 * 60_000) } });
    expect((await c.patch("/api/consent/parent-email").send({ parentEmail: uniqueEmail("p3") })).status).toBe(200);
    await User.updateOne({ email: body.email }, { $set: { "consent.parentStatus": "granted", "consent.parentRequestedAt": new Date(0) } });
    expect((await c.patch("/api/consent/parent-email").send({ parentEmail: uniqueEmail("p4") })).status).toBe(400);
  });
});

describe("Age in IST", () => {
  it("turns 18 at midnight India time, not 05:30", () => {
    // 01:00 IST on 18 Oct 2026 = 17 Oct 19:30 UTC
    expect(calcAge("2008-10-18", new Date("2026-10-17T19:30:00Z"))).toBe(18);
    expect(calcAge("2008-10-18", new Date("2026-10-17T18:00:00Z"))).toBe(17);   // 23:30 IST on the 17th
  });
});
