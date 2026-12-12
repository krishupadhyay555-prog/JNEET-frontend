// Question bookmarks: saved only once the key was seen, owner-only,
// search/filter, delete + Undo restores exactly, "Revise these" checks
// on the server and never leaks the key in the list.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import mongoose from "mongoose";
import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import QuestionBookmark from "../models/QuestionBookmark.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { purgeDeletedAccounts, GRACE_DAYS } from "../services/accountPurge.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User, TestAttempt, AllIndiaMock, QuestionBookmark].map((m) => m.deleteMany({}))); });

const mk = (chapter, text, extra = {}) => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter, type: "mcq",
  questionText: text, options: ["a", "b", "c", "d"], correctIndex: 2, explanation: `Why ${text}`, ...extra });
async function setup(status = "submitted", extra = {}) {
  const s = await signedInClient({ examMode: "JEE" });
  const uid = (await User.findOne({ email: s.body.email }).lean())._id;
  const qs = [mk("Optics", "Lens power"), mk("Optics", "Mirror formula"), mk("Kinematics", "Projectile range")];
  const att = await TestAttempt.create({ userId: uid, examMode: "JEE", subject: "All Subjects", chapter: "Full", mode: "test",
    totalQuestions: 3, status, questions: qs, ...extra });
  return { ...s, uid, att, qs };
}
const add = (c, att, q) => c.post("/api/bookmarks").send({ attemptId: String(att._id), questionId: String(q.questionId) });

describe("question bookmarks", () => {
  it("save from a finished test; list hides the key; search + subject/chapter filter", async () => {
    const { c, att, qs } = await setup();
    for (const q of qs) expect((await add(c, att, q)).status).toBe(201);
    expect((await add(c, att, qs[0])).status).toBe(200);                  // same question again → one row
    const all = await c.get("/api/bookmarks");
    expect(all.body.total).toBe(3);
    expect(all.body.items[0].q).not.toHaveProperty("correctIndex");
    expect(all.body.items[0].q).not.toHaveProperty("explanation");
    expect(JSON.stringify(all.body)).not.toContain("Why ");
    expect((await c.get("/api/bookmarks?chapter=Optics")).body.total).toBe(2);
    expect((await c.get("/api/bookmarks?q=mirror")).body.items.map((i) => i.q.questionText)).toEqual(["Mirror formula"]);
    expect((await c.get("/api/bookmarks?q=.*")).body.total).toBe(0);      // regex characters are literal
    expect(all.body.chapters).toEqual(expect.arrayContaining([{ subject: "Physics", chapter: "Optics", n: 2 }]));
    expect((await c.get(`/api/bookmarks/attempt/${att._id}`)).body.items.map((i) => i.questionId).sort()).toEqual(qs.map((q) => String(q.questionId)).sort());
  });

  it("can't bookmark (and so can't see the key) during a test or an open All-India mock", async () => {
    const live = await setup("in-progress");
    expect((await add(live.c, live.att, live.qs[0])).status).toBe(409);
    const mock = await AllIndiaMock.create({ examMode: "JEE", weekKey: "2026-12-13", title: "AI", opensAt: new Date(Date.now() - 9e6),
      lastStartAt: new Date(Date.now() - 1e6), closesAt: new Date(Date.now() + 3600e3), durationMinutes: 180, maxMarks: 300 });
    const ai = await setup("submitted", { allIndiaMockId: mock._id });
    expect((await add(ai.c, ai.att, ai.qs[0])).status).toBe(409);
    await AllIndiaMock.updateOne({ _id: mock._id }, { $set: { closesAt: new Date(Date.now() - 1000) } });
    expect((await add(ai.c, ai.att, ai.qs[0])).status).toBe(201);
  });

  it("revision: only a question already answered can be saved", async () => {
    const s = await setup("in-progress", { mode: "revision" });
    expect((await add(s.c, s.att, s.qs[0])).status).toBe(409);
    await TestAttempt.updateOne({ _id: s.att._id, "questions.questionId": s.qs[0].questionId }, { $set: { "questions.$.revealedAt": new Date(), "questions.$.selectedIndex": 1 } });
    expect((await add(s.c, s.att, s.qs[0])).status).toBe(201);
  });

  it("another student can't add from my test, read, delete or check my bookmark", async () => {
    const me = await setup();
    const other = await signedInClient({ examMode: "JEE" });
    expect((await add(other.c, me.att, me.qs[0])).status).toBe(404);
    const b = (await add(me.c, me.att, me.qs[0])).body.bookmark;
    expect((await other.c.get("/api/bookmarks")).body.total).toBe(0);
    expect((await other.c.delete(`/api/bookmarks/${b.id}`)).status).toBe(404);
    expect((await other.c.post(`/api/bookmarks/${b.id}/check`).send({ selectedIndex: 2 })).status).toBe(404);
  });

  it("delete → Undo restores exactly; deleted ones are not listed", async () => {
    const { c, att, qs } = await setup();
    const b = (await add(c, att, qs[0])).body.bookmark;
    const before = await QuestionBookmark.findById(b.id).lean();
    expect((await c.delete(`/api/bookmarks/${b.id}`)).status).toBe(200);
    expect((await c.get("/api/bookmarks")).body.total).toBe(0);
    expect((await c.delete(`/api/bookmarks/${b.id}`)).status).toBe(404);  // already deleted
    const r = await c.post(`/api/bookmarks/${b.id}/restore`);
    expect(r.status).toBe(200);
    const after = await QuestionBookmark.findById(b.id).lean();
    for (const k of ["key", "subject", "chapter", "q", "attemptId", "createdAt"]) expect(after[k], k).toEqual(before[k]);
    expect(after.deletedAt).toBeNull();
    expect((await c.get("/api/bookmarks")).body.total).toBe(1);
  });

  it("Revise these: wrong → shows key + explanation; right → correct", async () => {
    const { c, att, qs } = await setup();
    const b = (await add(c, att, qs[0])).body.bookmark;
    const w = await c.post(`/api/bookmarks/${b.id}/check`).send({ selectedIndex: 1 });
    expect(w.body).toMatchObject({ correct: false, correctIndex: 2, explanation: "Why Lens power" });
    expect((await c.post(`/api/bookmarks/${b.id}/check`).send({ selectedIndex: 2 })).body.correct).toBe(true);
  });

  it("account purge removes bookmarks", async () => {
    const { c, att, qs, uid } = await setup();
    await add(c, att, qs[0]);
    await User.updateOne({ _id: uid }, { $set: { isActive: false, deletedAt: new Date(Date.now() - (GRACE_DAYS + 1) * 864e5) } });
    await purgeDeletedAccounts();
    expect(await QuestionBookmark.countDocuments()).toBe(0);
  });
});
