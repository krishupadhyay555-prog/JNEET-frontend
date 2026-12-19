// DPDP "Download my data" must hold everything we keep about the student,
// incl. the Mistake Notebook and the AI coach notes written about them.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import mongoose from "mongoose";
import User from "../models/User.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AttemptCoach from "../models/AttemptCoach.js";
import GrowthCoach from "../models/GrowthCoach.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User, MistakeEntry, AttemptCoach, GrowthCoach].map((m) => m.deleteMany({}))); });

describe("data export", () => {
  it("includes the Mistake Notebook and AI coach notes — only the student's own", async () => {
    const me = await signedInClient();
    const other = await signedInClient();
    const [uid, oid] = await Promise.all([me, other].map(async (s) => (await User.findOne({ email: s.body.email }).lean())._id));
    const m = { examMode: "NEET", subject: "Physics", chapter: "Optics", q: { questionText: "Q?", correctIndex: 1 }, nextReviewAt: new Date() };
    await MistakeEntry.create([{ ...m, userId: uid, key: "bank:1" }, { ...m, userId: oid, key: "bank:2" }]);
    await AttemptCoach.collection.insertOne({ attemptId: new mongoose.Types.ObjectId(), userId: uid, lang: "english", coach: { summary: "Work on optics" }, model: "x", costInr: 0.4 });
    await GrowthCoach.collection.insertOne({ userId: uid, day: "2026-12-12", lang: "english", coach: { summary: "Keep going" }, model: "x", costInr: 0.3 });
    const boss = await signedInClient({ email: "boss@example.com" });
    const r = await boss.c.get(`/api/admin/users/${uid}/export`);
    expect(r.status).toBe(200);
    const data = JSON.parse(r.text);
    expect(data.mistakeNotebook).toHaveLength(1);
    expect(data.mistakeNotebook[0]).toMatchObject({ subject: "Physics", chapter: "Optics" });
    expect(data.aiCoachNotes.tests[0].coach.summary).toBe("Work on optics");
    expect(data.aiCoachNotes.growth[0].coach.summary).toBe("Keep going");
    expect(r.text).not.toContain("costInr");                        // internal cost is not personal data
  });
});
