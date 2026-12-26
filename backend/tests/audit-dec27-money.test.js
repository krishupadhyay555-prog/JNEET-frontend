// Pre-launch audit, 27 Dec 2026: payment + free-access loopholes.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";

vi.hoisted(() => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_fakeKeyId";
  process.env.RAZORPAY_KEY_SECRET = "fake_key_secret_for_tests";
  process.env.RAZORPAY_WEBHOOK_SECRET = "fake_webhook_secret_for_tests";
  process.env.RAZORPAY_API_URL = "https://rzp.fake/v1";
});

import User from "../models/User.js";
import Payment from "../models/Payment.js";
import AiDaily from "../models/AiDaily.js";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { reconcilePayments } from "../services/payments/billing.js";
import WebhookEvent from "../models/WebhookEvent.js";
import SeatCounter from "../models/SeatCounter.js";
import { env } from "../config/env.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

const DAY = 24 * 60 * 60 * 1000;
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

const sendWebhook = (c, raw, secret = "fake_webhook_secret_for_tests") =>
  c.post("/api/payments/webhook").set("Content-Type", "application/json")
    .set("X-Razorpay-Signature", hmac(secret, raw)).send(raw);

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Payment.deleteMany({}), AiDaily.deleteMany({}), WebhookEvent.deleteMany({}), SeatCounter.deleteMany({})]);
  clearMailbox(); stubRazorpay();
});
afterEach(() => { globalThis.fetch = realFetch; });

const buy = async (c, planId) => {
  const o = await c.post("/api/payments/order").send({ planId });
  expect(o.status).toBe(201);
  return payOrder(o.body.orderId);
};

describe("reconciliation", () => {
  it("a paid order is still found behind more than 50 abandoned ones", async () => {
    const { c, body } = await signedInClient({ examMode: "NEET" });
    const u = await User.findOne({ email: body.email }).lean();
    const old = new Date(Date.now() - 2 * DAY);
    await Payment.insertMany(Array.from({ length: 60 }, (_, i) => ({
      userId: u._id, payer: "student", planId: "pro_1m", tier: "pro", days: 30, amount: 19900,
      orderId: `order_old${i}`, status: "created", createdAt: old, updatedAt: old,
    })), { timestamps: false });
    await buy(c, "pro_1m");                                 // money taken, callback + webhook both lost
    await Payment.collection.updateOne({ orderId: { $regex: "^order_T" } }, { $set: { createdAt: new Date(Date.now() - 10 * 60_000) } });
    let applied = 0;
    for (let i = 0; i < 3; i += 1) applied += (await reconcilePayments()).applied;
    expect(applied).toBe(1);
    expect((await User.findById(u._id).lean()).plan).toBe("pro");
  });
});

describe("disputes", () => {
  it("a dispute we win is closed, so the creator's commission isn't held forever", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const paid = await buy(c, "jee_pass");
    expect((await c.post("/api/payments/verify").send(paid)).status).toBe(200);
    const send = (event) => sendWebhook(c, JSON.stringify({ event, payload: { dispute: { entity: { id: "disp_W1", payment_id: paid.paymentId } } } }));
    await send("payment.dispute.created");
    expect((await Payment.findOne({ paymentId: paid.paymentId }).lean()).flag).toBe("dispute");
    await send("payment.dispute.won");
    const p = await Payment.findOne({ paymentId: paid.paymentId }).lean();
    expect(p.flag).toBeNull();
    expect(p.status).toBe("paid");
  });
});

describe("exam lock", () => {
  it("a JEE Pass order paid after switching to NEET doesn't give NEET at the JEE price", async () => {
    const { c, body } = await signedInClient({ examMode: "JEE" });
    const paid = await buy(c, "jee_pass");
    expect((await c.patch("/api/user/exam-mode").send({ examMode: "NEET" })).status).toBe(200);
    expect((await c.post("/api/payments/verify").send(paid)).status).toBe(200);
    const u = await User.findOne({ email: body.email }).lean();
    expect(u).toMatchObject({ plan: "pro", planExam: "JEE", examMode: "JEE" });
  });
  it("a monthly plan follows the exam the student is on when it starts", async () => {
    const { c, body } = await signedInClient({ examMode: "JEE" });
    const paid = await buy(c, "pro_1m");
    await c.patch("/api/user/exam-mode").send({ examMode: "NEET" });
    expect((await c.post("/api/payments/verify").send(paid)).status).toBe(200);
    expect(await User.findOne({ email: body.email }).lean()).toMatchObject({ planExam: "NEET", examMode: "NEET" });
  });
});

describe("refund after a price change", () => {
  it("removes all the days the payment added", async () => {
    const { c, body } = await signedInClient();
    const paid = await buy(c, "pro_1m");
    await c.post("/api/payments/verify").send(paid);
    const before = env.PRICE_PRO_1M;
    try {
      env.PRICE_PRO_1M = "299";                             // founder raises the price later
      const raw = JSON.stringify({ event: "refund.processed", payload: { refund: { entity: { id: "rfnd_P1", payment_id: paid.paymentId, amount: 19900 } } } });
      expect((await sendWebhook(c, raw)).status).toBe(200);
    } finally { env.PRICE_PRO_1M = before; }
    expect((await User.findOne({ email: body.email }).lean()).plan).toBe("free");
  });
});
