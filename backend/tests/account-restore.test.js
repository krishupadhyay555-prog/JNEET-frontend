// Account delete → 30-day grace → founder restore brings back exactly the
// same account (plan, data, login); after the grace it can't be restored.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import User from "../models/User.js";
import Note from "../models/Note.js";
import { connectTestDb, disconnectTestDb, signedInClient, client, STRONG_PASSWORD } from "./helpers.js";
import { purgeDeletedAccounts, GRACE_DAYS } from "../services/accountPurge.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User.deleteMany({}), Note.deleteMany({})]); });

const end = new Date(Date.now() + 20 * 86_400_000);

describe("account delete → restore within grace", () => {
  it("founder restore brings back the same account, plan and notes; the student can log in again", async () => {
    const admin = await signedInClient({ email: "boss@example.com" });
    const s = await signedInClient();
    await User.updateOne({ email: s.body.email }, { $set: { plan: "pro", planExpiresAt: end } });
    await s.c.post("/api/notes").send({ content: "my formula" });
    expect((await s.c.delete("/api/user/account").send({ password: STRONG_PASSWORD })).status).toBe(200);
    expect((await client().post("/api/auth/login").send({ email: s.body.email, password: STRONG_PASSWORD })).status).not.toBe(200);

    const r = await admin.c.post("/api/admin/users/restore").send({ email: s.body.email.toUpperCase() });
    expect(r.status).toBe(200);
    const u = await User.findOne({ email: s.body.email }).lean();
    expect(u).toMatchObject({ isActive: true, deletedAt: null, plan: "pro" });
    expect(u.planExpiresAt.toISOString()).toBe(end.toISOString());
    expect(await Note.countDocuments({ userId: u._id })).toBe(1);
    expect((await client().post("/api/auth/login").send({ email: s.body.email, password: STRONG_PASSWORD })).status).toBe(200);
  });

  it("after the grace (purged) or for a never-deleted account → 404/409; students can't call it", async () => {
    const admin = await signedInClient({ email: "boss@example.com" });
    const s = await signedInClient();
    expect((await admin.c.post("/api/admin/users/restore").send({ email: s.body.email })).status).toBe(409);
    expect((await s.c.post("/api/admin/users/restore").send({ email: s.body.email })).status).toBe(404);
    await s.c.delete("/api/user/account").send({ password: STRONG_PASSWORD });
    await User.updateOne({ email: s.body.email }, { $set: { deletedAt: new Date(Date.now() - (GRACE_DAYS + 1) * 86_400_000) } });
    await purgeDeletedAccounts();
    expect((await admin.c.post("/api/admin/users/restore").send({ email: s.body.email })).status).toBe(404);
  });
});
