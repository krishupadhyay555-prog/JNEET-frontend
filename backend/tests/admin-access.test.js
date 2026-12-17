// Admin preview access: email OTP + separate admin password, 5 wrong tries
// lock it, 30-minute session, preview only for the admin's own requests,
// never a payment, never on the leaderboard, never for non-admins.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

vi.hoisted(() => {
  process.env.ADMIN_EMAILS = "boss@example.com";
  process.env.ADMIN_PASSWORD_HASH = "$2b$04$WCU/f1dNBTfqYB2JIazb5u5YrSaPE1oU8zBtJeJj2PL9DtkdleXG2";
});
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import mongoose from "mongoose";
import User from "../models/User.js";
import AdminAccess from "../models/AdminAccess.js";
import AdminAudit from "../models/AdminAudit.js";
import Payment from "../models/Payment.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { mailbox, clearMailbox } from "./mailbox.js";
import { leaderboard, _resetLeaderboardCache } from "../services/allIndiaMock.js";
import { readElevation } from "../services/adminAccess.js";
import jwt from "jsonwebtoken";

const PASS = "Admin-Test-Pass-123";
const A = "/api/auth/admin-access";
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User, AdminAccess, AdminAudit, Payment, TestAttempt, AllIndiaMock].map((m) => m.deleteMany({}))); clearMailbox(); });

async function elevated() {
  const s = await signedInClient({ email: "boss@example.com" });
  expect((await s.c.post(`${A}/code`)).status).toBe(200);
  const otp = mailbox.adminOtp.get("boss@example.com");
  const v = await s.c.post(`${A}/verify`).send({ otp, password: PASS });
  expect(v.status).toBe(200);
  return s;
}

describe("admin preview access", () => {
  it("non-admins get 404 everywhere and can't get a preview", async () => {
    const s = await signedInClient();
    for (const [m, p] of [["get", ""], ["post", "/code"], ["post", "/verify"], ["post", "/preview"], ["post", "/end"]]) {
      expect((await s.c[m](`${A}${p}`).send({ otp: "123456", password: "x", as: "elite" })).status).toBe(404);
    }
    expect((await s.c.get("/api/auth/me")).body.student.plan).toBe("free");
  });

  it("code + admin password → 30-min session; preview Elite changes only what the admin sees", async () => {
    const s = await elevated();
    const st = await s.c.get(A);
    expect(st.body).toMatchObject({ elevated: true, preview: null });
    expect(new Date(st.body.expiresAt).getTime() - Date.now()).toBeLessThanOrEqual(30 * 60 * 1000);
    expect((await s.c.post(`${A}/preview`).send({ as: "elite" })).status).toBe(200);
    const me = (await s.c.get("/api/auth/me")).body.student;
    expect(me).toMatchObject({ plan: "elite", preview: "elite" });
    expect((await s.c.get("/api/mistakes?status=open")).status).toBe(200);         // Pro feature opens
    const db = await User.findOne({ email: "boss@example.com" }).lean();
    expect(db.plan ?? "free").toBe("free");                                       // nothing stored
    expect(await Payment.countDocuments()).toBe(0);
    await s.c.post(`${A}/preview`).send({ as: "pass" });
    expect((await s.c.get("/api/auth/me")).body.student).toMatchObject({ plan: "pro", planPass: true });
    await s.c.post(`${A}/preview`).send({ as: "off" });
    expect((await s.c.get("/api/auth/me")).body.student.plan).toBe("free");
    const paths = (await AdminAudit.find().lean()).map((r) => `${r.path} ${r.target ?? ""}`.trim());
    expect(paths).toEqual(expect.arrayContaining([`${A}/code`, `${A}/verify`, `${A}/preview elite`, `${A}/preview off`]));
  });

  it("preview can't buy: order/verify/parent-link refused", async () => {
    const s = await elevated();
    await s.c.post(`${A}/preview`).send({ as: "pro" });
    for (const p of ["/api/payments/order", "/api/payments/verify", "/api/payments/parent-link"]) {
      const r = await s.c.post(p).send({ planId: "pro_1m" });
      expect(r.status, p).toBe(403);
      expect(r.body.code).toBe("ADMIN_PREVIEW");
    }
  });

  it("the admin cookie alone (without the admin's login) gives nothing; session end + expiry stop the preview", async () => {
    const s = await elevated();
    await s.c.post(`${A}/preview`).send({ as: "elite" });
    // The admin cookie is bound to the admin's account: on anyone else it is ignored.
    const admin = await User.findOne({ email: "boss@example.com" }).lean();
    const row = await AdminAccess.findOne({ userId: admin._id }).lean();
    const token = jwt.sign({ id: String(admin._id), sv: row.sessionVersion }, process.env.JWT_SECRET, { audience: "jneet-admin", expiresIn: 600 });
    const other = await signedInClient();
    const otherUser = await User.findOne({ email: other.body.email }).lean();
    expect(await readElevation({ cookies: { jneet_admin: token } }, otherUser)).toBeNull();
    expect(await readElevation({ cookies: { jneet_admin: token } }, admin)).not.toBeNull();
    const old = jwt.sign({ id: String(admin._id), sv: row.sessionVersion }, process.env.JWT_SECRET, { audience: "jneet-admin", expiresIn: -10 });
    expect(await readElevation({ cookies: { jneet_admin: old } }, admin)).toBeNull();   // expired (30 min) → nothing
    await s.c.post(`${A}/end`);
    expect((await s.c.get("/api/auth/me")).body.student.plan).toBe("free");
    expect((await s.c.post(`${A}/preview`).send({ as: "elite" })).status).toBe(401);
  });

  it("5 wrong tries (code or password) lock for 30 min, even with the right ones after", async () => {
    const s = await signedInClient({ email: "boss@example.com" });
    await s.c.post(`${A}/code`);
    const otp = mailbox.adminOtp.get("boss@example.com");
    const wrongs = [{ otp, password: "nope" }, { otp: "000000", password: PASS }, { otp, password: "nope2" }, { otp, password: "x" }];
    for (const [i, w] of wrongs.entries()) {
      const r = await s.c.post(`${A}/verify`).send(w);
      expect(r.status).toBe(401);
      expect(r.body.attemptsLeft).toBe(4 - i);
    }
    const fifth = await s.c.post(`${A}/verify`).send({ otp, password: "y" });
    expect(fifth.status).toBe(423);
    expect(mailbox.alerts.some((a) => /locked/.test(a.subject))).toBe(true);
    expect((await s.c.post(`${A}/verify`).send({ otp, password: PASS })).status).toBe(423);
    expect((await s.c.post(`${A}/code`)).status).toBe(423);
    await AdminAccess.updateOne({}, { $set: { lockedUntil: new Date(Date.now() - 1000) } });   // 30 min later
    await new Promise((r) => setTimeout(r, 10));
    await AdminAccess.updateOne({}, { $set: { otpExpiresAt: new Date(Date.now() - 1000) } });   // past resend cooldown
    expect((await s.c.post(`${A}/code`)).status).toBe(200);
    expect((await s.c.post(`${A}/verify`).send({ otp: mailbox.adminOtp.get("boss@example.com"), password: PASS })).status).toBe(200);
  });

  it("an expired code never works", async () => {
    const s = await signedInClient({ email: "boss@example.com" });
    await s.c.post(`${A}/code`);
    await AdminAccess.updateOne({}, { $set: { otpExpiresAt: new Date(Date.now() - 1) } });
    expect((await s.c.post(`${A}/verify`).send({ otp: mailbox.adminOtp.get("boss@example.com"), password: PASS })).status).toBe(401);
  });

  it("admin accounts never appear on the All-India leaderboard", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const kid = await signedInClient();
    const [bid, kidId] = await Promise.all(["boss@example.com", kid.body.email].map(async (e) => (await User.findOne({ email: e }).lean())._id));
    const now = Date.now();
    const mock = await AllIndiaMock.create({ examMode: "NEET", weekKey: "2026-12-06", title: "AI", opensAt: new Date(now - 9e6), lastStartAt: new Date(now - 8e6),
      closesAt: new Date(now - 1000), durationMinutes: 180, maxMarks: 720 });
    const row = (userId, marks) => ({ userId, examMode: "NEET", subject: "All", chapter: "AI", mode: "test", allIndiaMockId: mock._id, totalQuestions: 1,
      status: "submitted", marksObtained: marks, startedAt: new Date(now - 8e6), submittedAt: new Date(now - 7e6) });
    await TestAttempt.create([row(bid, 700), row(kidId, 300)]);
    _resetLeaderboardCache();
    const lb = await leaderboard(mock, kidId);
    expect(lb.top).toHaveLength(1);
    expect(lb.me.rank).toBe(1);
    void boss; void mongoose;
  });
});
