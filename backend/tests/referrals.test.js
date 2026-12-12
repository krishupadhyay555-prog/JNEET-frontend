// Invite friends (D21): counting rules, rewards, caps, abuse checks, revoke.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient, client, registerBody } from "./helpers.js";
import User from "../models/User.js";
import TestAttempt from "../models/TestAttempt.js";
import Referral from "../models/Referral.js";
import RewardGrant from "../models/RewardGrant.js";
import { abuseCheck, grantDays, maybeCountReferral, revokeReferral, approveReferral, settleInviter, MAX_COUNTED_PER_MONTH } from "../services/referrals.js";

vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User.deleteMany({}), TestAttempt.deleteMany({}), Referral.deleteMany({}), RewardGrant.deleteMany({})]); clearMailbox(); });

const DAY = 86_400_000;
let dev = 0;
// Real-looking, unrelated addresses (example.com would look like one private domain).
const letters = () => Array.from({ length: 8 }, () => "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]).join("");
const gmail = () => `${letters()}@gmail.com`;
async function inviter(overrides = {}) {
  const s = await signedInClient({ name: "Krish Upadhyay", email: gmail(), deviceId: `dev-inviter-${(dev += 1)}`, ...overrides });
  const me = await s.c.get("/api/referral/me");
  return { ...s, code: me.body.code, user: await User.findOne({ email: s.body.email }) };
}
async function friendOf(code, overrides = {}) {
  const s = await signedInClient({ name: "Asha Verma", email: gmail(), deviceId: `dev-friend-${(dev += 1)}`, source: { ref: code.toLowerCase() }, ...overrides });
  return { ...s, user: await User.findOne({ email: s.body.email }) };
}
async function finishTest(c, user, mode = "test", answered = 6) {
  const qs = Array.from({ length: 6 }, () => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter: "Optics", type: "mcq", questionText: "q", options: ["a", "b", "c", "d"], correctIndex: 1 }));
  const t = await TestAttempt.create({ userId: user._id, examMode: "NEET", subject: "Physics", chapter: "Optics", mode, questions: qs, totalQuestions: qs.length, maxMarks: 4 * qs.length });
  const r = await c.post(`/api/test/${t._id}/submit`).send({ answers: qs.slice(0, answered).map((q, i) => ({ questionId: String(q.questionId), selectedIndex: i % 2 })) });
  expect(r.status).toBe(200);
}
const planOf = (email) => User.findOne({ email }).select("plan planExpiresAt planPassUntil").lean();

describe("referral code + link", () => {
  it("every student gets one short code; the public lookup shows only the inviter's first name", async () => {
    const a = await inviter();
    expect(a.code).toMatch(/^KRISH[2-9A-HJ-NP-Z]{2,3}$/);
    expect((await a.c.get("/api/referral/me")).body.code).toBe(a.code);          // stable
    const look = await client().get(`/api/referral/code/${a.code.toLowerCase()}`);
    expect(look.body).toMatchObject({ kind: "referral", inviter: "Krish", friendDays: 5 });
    expect(JSON.stringify(look.body)).not.toContain("Upadhyay");
    expect((await client().get("/api/referral/code/NOPE99")).status).toBe(404);
  });

  it("code lookups are rate-limited", async () => {
    const c = client();
    let last;
    for (let i = 0; i < 21; i += 1) last = await c.get(`/api/referral/code/ZZZZ${i}`);
    expect(last.status).toBe(429);
  });
});

describe("counting", () => {
  it("does NOT count on sign-up; counts after verified email + 1 finished test; friend gets 5 days Pro", async () => {
    const a = await inviter();
    const f = await friendOf(a.code);
    expect(await Referral.findOne({ friendId: f.user._id }).lean()).toMatchObject({ status: "pending", friendFirstName: "Asha" });
    expect((await planOf(f.body.email)).plan).toBe("free");
    await finishTest(f.c, f.user, "revision");                                    // revision isn't a test
    expect((await Referral.findOne({ friendId: f.user._id }).lean()).status).toBe("pending");
    await finishTest(f.c, f.user);
    expect((await Referral.findOne({ friendId: f.user._id }).lean()).status).toBe("counted");
    const p = await planOf(f.body.email);
    expect(p.plan).toBe("pro");
    expect(Math.round((new Date(p.planExpiresAt) - Date.now()) / DAY)).toBe(5);
    await finishTest(f.c, f.user);                                                // second test: no second reward
    expect(await RewardGrant.countDocuments({ userId: f.user._id, kind: "friend" })).toBe(1);
    const me = (await a.c.get("/api/referral/me")).body;
    expect(me).toMatchObject({ counted: 1, perReward: 1, monthsEarned: 1 });
    expect(me.history[0]).toMatchObject({ name: "Asha", status: "counted" });
  });

  it("an unverified sign-up never creates a referral", async () => {
    const a = await inviter();
    const c = client();
    const body = registerBody({ source: { ref: a.code } });
    await c.post("/api/auth/register").send(body);
    expect(await Referral.countDocuments()).toBe(0);
    expect((await User.findOne({ email: body.email }).lean()).referredBy.code).toBe(a.code);
  });

  it("inviter gets 7 days once a month, even with 2 friends", async () => {
    const a = await inviter();
    for (let i = 0; i < 2; i += 1) { const f = await friendOf(a.code, { name: `Friend${"abc"[i]} X` }); await finishTest(f.c, f.user); }
    const p = await planOf(a.body.email);
    expect(p.plan).toBe("pro");
    expect(Math.round((new Date(p.planExpiresAt) - Date.now()) / DAY)).toBe(7);
    expect((await a.c.get("/api/referral/me")).body).toMatchObject({ counted: 2, monthsEarned: 1, capReached: true });
  });

  it("caps the inviter at 1 reward a month", async () => {
    const a = await inviter();
    for (let i = 0; i < 1; i += 1) await RewardGrant.create({ userId: a.user._id, kind: "referrer", days: 7 });
    const fakes = [];
    for (let i = 0; i < 21; i += 1) fakes.push({ referrerId: a.user._id, friendId: new mongoose.Types.ObjectId(), code: a.code, status: "counted", countedAt: new Date(Date.now() - 40 * DAY) });
    await Referral.insertMany(fakes.slice(0, 1).map((x) => ({ ...x, countedAt: new Date(Date.now() - 40 * DAY) })));  // 2 old counted = 2 rewards
    { const f = await friendOf(a.code, { name: "Palx Y" }); await finishTest(f.c, f.user); }
    expect(await RewardGrant.countDocuments({ userId: a.user._id, kind: "referrer" })).toBe(1);
    expect(await RewardGrant.countDocuments({ userId: a.user._id, kind: "capped" })).toBe(1);
    expect((await planOf(a.body.email)).plan).toBe("free");
  });

  it(`max ${MAX_COUNTED_PER_MONTH} counted friends per inviter per month`, async () => {
    const a = await inviter();
    await Referral.insertMany(Array.from({ length: MAX_COUNTED_PER_MONTH }, () => ({ referrerId: a.user._id, friendId: new mongoose.Types.ObjectId(), code: a.code, status: "counted", countedAt: new Date() })));
    const f = await friendOf(a.code);
    await finishTest(f.c, f.user);
    expect((await Referral.findOne({ friendId: f.user._id }).lean()).status).toBe("over_limit");
    expect((await planOf(f.body.email)).plan).toBe("free");
  });
});

describe("rewards never break a paid plan", () => {
  it("a paid pass keeps its end + deep analysis date; the free days go after it", async () => {
    const s = await signedInClient();
    const passEnd = new Date(Date.now() + 100 * DAY);
    await User.updateOne({ email: s.body.email }, { $set: { plan: "pro", planExpiresAt: passEnd, planPassUntil: passEnd } });
    const u = await User.findOne({ email: s.body.email });
    await grantDays(u._id, 7, { kind: "friend", referralIds: [new mongoose.Types.ObjectId()] });
    const p = await planOf(s.body.email);
    expect(new Date(p.planExpiresAt).getTime()).toBe(passEnd.getTime() + 7 * DAY);
    expect(new Date(p.planPassUntil).getTime()).toBe(passEnd.getTime());
  });

  it("Elite stays Elite (days converted by value); a no-end manual plan is left alone", async () => {
    const s = await signedInClient();
    const end = new Date(Date.now() + 10 * DAY);
    await User.updateOne({ email: s.body.email }, { $set: { plan: "elite", planExpiresAt: end } });
    const u = await User.findOne({ email: s.body.email });
    await grantDays(u._id, 7, { kind: "referrer" });
    const p = await planOf(s.body.email);
    expect(p.plan).toBe("elite");
    expect(new Date(p.planExpiresAt).getTime()).toBeGreaterThan(end.getTime());
    expect(new Date(p.planExpiresAt).getTime()).toBeLessThan(end.getTime() + 7 * DAY);
    await User.updateOne({ email: s.body.email }, { $set: { plan: "elite", planExpiresAt: null } });
    await grantDays(u._id, 7, { kind: "referrer" });
    expect((await planOf(s.body.email)).planExpiresAt).toBeNull();
  });
});

describe("abuse checks", () => {
  it("self-invite with your own code is ignored", async () => {
    const a = await inviter();
    await User.updateOne({ _id: a.user._id }, { $set: { referredBy: null } });
    const again = await client().post("/api/auth/register").send(registerBody({ email: a.body.email.replace("@", "+2@"), source: { ref: a.code } }));
    expect([201, 409]).toContain(again.status);
    expect(await Referral.countDocuments()).toBe(0);
  });

  it("same device → blocked; look-alike email → flagged; throwaway email → blocked", async () => {
    const inv = { _id: new mongoose.Types.ObjectId(), email: "krish.up@gmail.com", signupDevice: "d1", signupNet: "n1" };
    expect((await abuseCheck({ _id: new mongoose.Types.ObjectId(), email: "x@gmail.com", signupDevice: "d1" }, inv)).status).toBe("blocked");
    expect((await abuseCheck({ _id: new mongoose.Types.ObjectId(), email: "krishup2@gmail.com", signupDevice: "d2" }, inv)).status).toBe("flagged");
    expect((await abuseCheck({ _id: new mongoose.Types.ObjectId(), email: "asha@mailinator.com", signupDevice: "d3" }, inv)).status).toBe("blocked");
    expect(await abuseCheck({ _id: new mongoose.Types.ObjectId(), email: "asha.v@gmail.com", signupDevice: "d4" }, inv)).toBeNull();
    expect((await abuseCheck({ _id: new mongoose.Types.ObjectId(), email: "a@tinyco.in" }, { ...inv, email: "k@tinyco.in" })).status).toBe("flagged");
  });

  it("same device in a real flow: blocked, no reward", async () => {
    const a = await inviter({ deviceId: "shared-phone" });
    const f = await friendOf(a.code, { deviceId: "shared-phone" });
    await finishTest(f.c, f.user);
    expect((await Referral.findOne({ friendId: f.user._id }).lean()).status).toBe("blocked");
    expect((await planOf(f.body.email)).plan).toBe("free");
  });
});

describe("founder approve / revoke", () => {
  it("approve a flagged one gives rewards; revoke takes friend + inviter rewards back", async () => {
    const a = await inviter();
    const friends = [];
    for (let i = 0; i < 1; i += 1) { const f = await friendOf(a.code, { name: `Mate${"pqr"[i]} Z` }); await finishTest(f.c, f.user); friends.push(f); }
    expect((await planOf(a.body.email)).plan).toBe("pro");
    const ref = await Referral.findOne({ friendId: friends[0].user._id }).lean();
    await revokeReferral(ref._id);
    expect((await planOf(friends[0].body.email)).plan).toBe("free");
    expect((await planOf(a.body.email)).plan).toBe("free");                    // their only friend revoked → 7 days removed
    expect((await Referral.findById(ref._id).lean()).status).toBe("revoked");

    await Referral.updateOne({ _id: ref._id }, { $set: { status: "flagged" } });
    await approveReferral(ref._id);
    expect((await planOf(friends[0].body.email)).plan).toBe("pro");
    expect((await planOf(a.body.email)).plan).toBe("pro");
  });

  it("admin API: list, revoke; students get 404", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const a = await inviter();
    const f = await friendOf(a.code);
    const ref = await Referral.findOne({ friendId: f.user._id }).lean();
    const list = await boss.c.get("/api/admin/referrals");
    expect(list.body.rows[0]).toMatchObject({ status: "pending", code: a.code });
    expect(list.body.rows[0].friend).not.toBe(f.body.email);                    // masked
    expect((await boss.c.post(`/api/admin/referrals/${ref._id}/revoke`)).status).toBe(200);
    expect((await a.c.get("/api/admin/referrals")).status).toBe(404);
    expect(await maybeCountReferral(f.user._id)).toBeNull();
  });
});

describe("hardening", () => {
  it("an empty or near-empty submit doesn't count; a real test later does", async () => {
    const a = await inviter();
    const f = await friendOf(a.code);
    await finishTest(f.c, f.user, "test", 1);
    await finishTest(f.c, f.user, "test", 4);
    expect((await Referral.findOne({ friendId: f.user._id })).status).toBe("pending");
    await finishTest(f.c, f.user, "test", 5);
    expect((await Referral.findOne({ friendId: f.user._id })).status).toBe("counted");
  });

  it("two settle runs at the same instant pay one friend only once", async () => {
    const a = await inviter();
    for (let i = 0; i < 1; i += 1) {
      const f = await friendOf(a.code, { name: `Duo${"klm"[i]} Q` });
      await Referral.create({ referrerId: a.user._id, friendId: f.user._id, code: a.code, status: "counted", countedAt: new Date() }).catch(() => {});
      await Referral.updateOne({ friendId: f.user._id }, { $set: { status: "counted", countedAt: new Date() } });
    }
    await Promise.all([settleInviter(a.user._id), settleInviter(a.user._id), settleInviter(a.user._id)]);
    expect(await RewardGrant.countDocuments({ userId: a.user._id, kind: "referrer", revokedAt: null })).toBe(1);
    const u = await planOf(a.user.email);
    const days = (new Date(u.planExpiresAt) - Date.now()) / DAY;
    expect(days).toBeGreaterThan(6);
    expect(days).toBeLessThan(8);
  });
});
