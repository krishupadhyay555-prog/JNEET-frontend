// Creator (affiliate) codes: server-side discount on Exam Passes, commission
// pending → payable → paid, cancelled by refunds / lost chargebacks.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";

vi.hoisted(() => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_fakeKeyId";
  process.env.RAZORPAY_KEY_SECRET = "fake_key_secret_for_tests";
  process.env.RAZORPAY_WEBHOOK_SECRET = "fake_webhook_secret_for_tests";
  process.env.RAZORPAY_API_URL = "https://rzp.fake/v1";
  process.env.ADMIN_EMAILS = "boss@example.com";
});

import User from "../models/User.js";
import Payment from "../models/Payment.js";
import Affiliate from "../models/Affiliate.js";
import WebhookEvent from "../models/WebhookEvent.js";
import SeatCounter from "../models/SeatCounter.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const realFetch = globalThis.fetch;
let rz; // fake Razorpay state

function hmac(secret, data) {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

function stubRazorpay() {
  rz = { orders: new Map(), payments: new Map(), n: 0, captureMode: "auto", failCreate: false, calls: [] };
  globalThis.fetch = vi.fn(async (url, init = {}) => {
    const u = String(url);
    if (!u.startsWith("https://rzp.fake/v1")) return realFetch(url, init);
    const path = u.slice("https://rzp.fake/v1".length);
    rz.calls.push(`${init.method} ${path}`);
    const auth = init.headers?.Authorization;
    const expected = `Basic ${Buffer.from("rzp_test_fakeKeyId:fake_key_secret_for_tests").toString("base64")}`;
    if (auth !== expected) return Response.json({ error: { description: "auth" } }, { status: 401 });
    if (init.method === "POST" && path === "/orders") {
      if (rz.failCreate) return Response.json({ error: { description: "down" } }, { status: 500 });
      const body = JSON.parse(init.body);
      const id = `order_T${String(++rz.n).padStart(10, "0")}`;
      const o = { id, amount: body.amount, currency: body.currency, receipt: body.receipt, notes: body.notes, status: "created" };
      rz.orders.set(id, o);
      return Response.json(o);
    }
    let m = /^\/orders\/([^/]+)\/payments$/.exec(path);
    if (init.method === "GET" && m) {
      return Response.json({ items: [...rz.payments.values()].filter((p) => p.order_id === m[1]) });
    }
    m = /^\/payments\/([^/]+)$/.exec(path);
    if (init.method === "GET" && m) {
      const p = rz.payments.get(m[1]);
      return p ? Response.json(p) : Response.json({ error: { description: "nf" } }, { status: 404 });
    }
    m = /^\/payments\/([^/]+)\/capture$/.exec(path);
    if (init.method === "POST" && m) {
      const p = rz.payments.get(m[1]);
      if (!p || p.status !== "authorized") return Response.json({ error: { description: "bad" } }, { status: 400 });
      p.status = "captured";
      return Response.json(p);
    }
    return Response.json({ error: { description: "?" } }, { status: 404 });
  });
}

// What Razorpay's checkout does when the payer finishes.
function payOrder(orderId, { amount, email = "payer@example.com" } = {}) {
  const o = rz.orders.get(orderId);
  const id = `pay_T${String(++rz.n).padStart(10, "0")}`;
  rz.payments.set(id, {
    id, order_id: orderId, amount: amount ?? o.amount, currency: "INR",
    status: rz.captureMode === "auto" ? "captured" : "authorized", method: "upi", email,
  });
  return { orderId, paymentId: id, signature: hmac("fake_key_secret_for_tests", `${orderId}|${id}`) };
}

function webhookBody(event, paymentId) {
  const p = rz.payments.get(paymentId);
  return JSON.stringify({ event, payload: { payment: { entity: p } } });
}
const sendWebhook = (c, raw, secret = "fake_webhook_secret_for_tests") =>
  c.post("/api/payments/webhook").set("Content-Type", "application/json")
    .set("X-Razorpay-Signature", hmac(secret, raw)).send(raw);

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Payment.deleteMany({}), Affiliate.deleteMany({}), WebhookEvent.deleteMany({}), SeatCounter.deleteMany({})]);
  clearMailbox(); stubRazorpay();
  await Affiliate.create({ name: "Physics Wala Fan", code: "RAHUL15", percent: 15, adultConfirmed: true });
});
afterEach(() => { globalThis.fetch = realFetch; });

const DAY = 86_400_000;
async function buyPass(code = "rahul15", exam = "JEE") {
  const s = await signedInClient({ examMode: exam });
  const o = await s.c.post("/api/payments/order").send({ planId: exam === "JEE" ? "jee_pass" : "neet_pass", ...(code ? { code } : {}) });
  return { ...s, o };
}
async function pay(s) {
  const paid = payOrder(s.o.body.orderId);
  expect((await s.c.post("/api/payments/verify").send(paid)).status).toBe(200);
  return paid;
}
const refundRaw = (paymentId, amount) => JSON.stringify({ event: "refund.processed", payload: { refund: { entity: { id: `rfnd_${paymentId.slice(-6)}`, payment_id: paymentId, amount } } } });

describe("discount at checkout (server decides)", () => {
  it("₹50 off the early-bird JEE pass; stored on the order and on Razorpay", async () => {
    const s = await buyPass();
    expect(s.o.status).toBe(201);
    expect(s.o.body).toMatchObject({ amount: 54900, listAmount: 59900, discount: 5000, code: "RAHUL15" });
    expect(rz.orders.get(s.o.body.orderId).amount).toBe(54900);
    expect(await Payment.findOne({ orderId: s.o.body.orderId }).lean()).toMatchObject({ amount: 54900, listAmount: 59900, discount: 5000, affiliateCode: "RAHUL15", commission: { percent: 15 } });
  });

  it("never trusts a price from the browser", async () => {
    const s = await signedInClient({ examMode: "JEE" });
    const r = await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: "RAHUL15", amount: 100 });
    expect(r.status).toBe(400);
    expect(rz.orders.size).toBe(0);
  });

  it("passes only; bad / ended codes and friend invite codes are refused", async () => {
    const s = await signedInClient({ examMode: "JEE" });
    expect((await s.c.post("/api/payments/order").send({ planId: "pro_1m", code: "RAHUL15" })).body.code).toBe("PASS_ONLY");
    expect((await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: "NOPE1234" })).body.code).toBe("BAD_CODE");
    await Affiliate.updateOne({ code: "RAHUL15" }, { $set: { active: false } });
    expect((await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: "RAHUL15" })).status).toBe(400);
    const me = await s.c.get("/api/referral/me");
    const r = await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: me.body.code });
    expect(r.body.code).toBe("INVITE_CODE");                       // invite + creator code can't both apply
    expect(rz.orders.size).toBe(0);
  });

  it("a creator can't use their own code (no self-discount, no self-commission)", async () => {
    const s = await signedInClient({ examMode: "JEE" });
    await Affiliate.updateOne({ code: "RAHUL15" }, { $set: { contact: `UPI rahul@ybl, mail ${s.body.email.toUpperCase()}` } });
    const r = await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: "RAHUL15" });
    expect(r.status).toBe(400);
    expect(r.body.code).toBe("OWN_CODE");
    expect(rz.orders.size).toBe(0);
  });

  it("same plan + same code reuses the open order; a different code makes a new one", async () => {
    const s = await buyPass();
    const again = await s.c.post("/api/payments/order").send({ planId: "jee_pass", code: "RAHUL15" });
    expect(again.body).toMatchObject({ orderId: s.o.body.orderId, reused: true });
    const noCode = await s.c.post("/api/payments/order").send({ planId: "jee_pass" });
    expect(noCode.body.orderId).not.toBe(s.o.body.orderId);
    expect(noCode.body.amount).toBe(59900);
  });

  it("early-bird seat is still counted for a discounted order", async () => {
    const s = await buyPass();
    await pay(s);
    expect((await SeatCounter.findById("jee_pass").lean()).reserved).toBe(1);
  });
});

describe("commission", () => {
  it("15% of what was paid: pending → payable after 7 days → paid (founder marks)", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const s = await buyPass();
    await pay(s);
    const p = await Payment.findOne({ orderId: s.o.body.orderId }).lean();
    expect(p.commission).toMatchObject({ percent: 15, amount: 8235, status: "pending" });   // 15% of ₹549
    expect(Math.round((new Date(p.commission.payableAt) - new Date(p.paidAt)) / DAY)).toBe(7);

    expect((await boss.c.post("/api/admin/affiliates/commissions/mark-paid").send({ paymentIds: [String(p._id)] })).body.marked).toBe(0);
    let rep = (await boss.c.get("/api/admin/affiliates")).body;
    expect(rep.affiliates[0]).toMatchObject({ code: "RAHUL15", sales: 1, refunds: 0, paidRupees: 549, commission: { pending: 82.35, payable: 0 } });

    await Payment.updateOne({ _id: p._id }, { $set: { "commission.payableAt": new Date(Date.now() - 1000) } });
    rep = (await boss.c.get("/api/admin/affiliates")).body;
    expect(rep.affiliates[0].commission.payable).toBe(82.35);
    expect((await boss.c.post("/api/admin/affiliates/commissions/mark-paid").send({ paymentIds: [String(p._id)] })).body.marked).toBe(1);
    expect((await Payment.findById(p._id).lean()).commission.status).toBe("paid");

    const csv = await boss.c.get("/api/admin/affiliates/report.csv");
    expect(csv.headers["content-type"]).toMatch(/text\/csv/);
    expect(csv.text.split("\n")[0]).toMatch(/^date_ist,creator,code,percent,order_id/);
    expect(csv.text).toContain(",RAHUL15,15,");
    expect(csv.text).toContain(",549,");
  });

  it("a refund cancels it (and flags a clawback if it was already paid out)", async () => {
    const s = await buyPass();
    const paid = await pay(s);
    await Payment.updateOne({ paymentId: paid.paymentId }, { $set: { "commission.status": "paid", "commission.paidAt": new Date() } });
    expect((await sendWebhook(s.c, refundRaw(paid.paymentId, 54900))).status).toBe(200);
    const p = await Payment.findOne({ paymentId: paid.paymentId }).lean();
    expect(p.status).toBe("refunded");
    expect(p.commission).toMatchObject({ status: "cancelled", paidAfterCancel: true });
  });

  it("an open dispute holds it; a lost one cancels it", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const s = await buyPass();
    const paid = await pay(s);
    const dispute = (event) => JSON.stringify({ event, payload: { dispute: { entity: { id: "disp_Z1", payment_id: paid.paymentId } } } });
    await sendWebhook(s.c, dispute("payment.dispute.created"));
    await Payment.updateOne({ paymentId: paid.paymentId }, { $set: { "commission.payableAt": new Date(Date.now() - 1000) } });
    const p = await Payment.findOne({ paymentId: paid.paymentId }).lean();
    expect((await boss.c.get("/api/admin/affiliates")).body.affiliates[0].commission.onHold).toBe(82.35);
    expect((await boss.c.post("/api/admin/affiliates/commissions/mark-paid").send({ paymentIds: [String(p._id)] })).body.marked).toBe(0);
    await sendWebhook(s.c, dispute("payment.dispute.lost"));
    expect((await Payment.findById(p._id).lean()).commission.status).toBe("cancelled");
  });

  it("no code → no commission, full price", async () => {
    const s = await buyPass(null);
    await pay(s);
    const p = await Payment.findOne({ orderId: s.o.body.orderId }).lean();
    expect(p).toMatchObject({ amount: 59900, discount: 0, affiliateId: null, commission: null });
  });
});

describe("admin: creator codes", () => {
  it("must confirm 18+; codes are unique (also against invite codes); students get 404", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const body = { name: "Neha Bio", code: "NEHA10", percent: 15, contact: "neha@upi" };
    expect((await boss.c.post("/api/admin/affiliates").send(body)).status).toBe(400);
    const ok = await boss.c.post("/api/admin/affiliates").send({ ...body, adultConfirmed: true });
    expect(ok.status).toBe(201);
    expect(ok.body.affiliate.code).toBe("NEHA10");
    expect((await boss.c.post("/api/admin/affiliates").send({ ...body, code: "neha10", adultConfirmed: true })).status).toBe(409);
    const st = await signedInClient();
    const inviteCode = (await st.c.get("/api/referral/me")).body.code;
    expect((await boss.c.post("/api/admin/affiliates").send({ ...body, code: inviteCode, adultConfirmed: true })).status).toBe(409);
    expect((await boss.c.patch(`/api/admin/affiliates/${ok.body.affiliate._id}`).send({ active: false })).body.affiliate.active).toBe(false);
    expect((await st.c.get("/api/admin/affiliates")).status).toBe(404);
  });

  it("a creator link is saved on the student at sign-up (source tracking)", async () => {
    const s = await signedInClient({ source: { ref: "rahul15", utm_source: "youtube", utm_medium: "creator" } });
    const u = await User.findOne({ email: s.body.email }).lean();
    expect(u.affiliateRef).toBe("RAHUL15");
    expect(u.signupSource).toMatchObject({ ref: "rahul15", utm_source: "youtube", utm_medium: "creator" });
    expect(u.referredBy).toBeNull();
    const look = await s.c.get("/api/referral/code/RAHUL15");
    expect(look.body).toMatchObject({ kind: "affiliate", discount: 5000, passesOnly: true });
  });
});
