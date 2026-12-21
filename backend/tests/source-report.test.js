// Ad source report: sign-ups → paid students → revenue per utm_source.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });

import User from "../models/User.js";
import Payment from "../models/Payment.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { sourceCsv } from "../services/sourceReport.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

beforeAll(connectTestDb);
afterAll(disconnectTestDb);

describe("GET /api/admin/sources", () => {
  it("is admin-only", async () => {
    const { c } = await signedInClient();
    const r = await c.get("/api/admin/sources");
    expect([401, 403, 404]).toContain(r.status);
  });

  it("counts sign-ups, paid students, net revenue and creator codes per source", async () => {
    const { c } = await signedInClient({ email: "boss@example.com" });
    const base = { password: "Passw0rd!x", isEmailVerified: true, consent: { ageGroup: "adult" }, examMode: "NEET" };
    const src = (s) => ({ utm_source: s, utm_campaign: "dec_launch" });
    const [a, b, , d] = await User.create([
      { ...base, name: "A One", email: "a1@test.dev", signupSource: src("tg_neetwala") },
      { ...base, name: "B Two", email: "b2@test.dev", signupSource: src("tg_neetwala") },
      { ...base, name: "C Three", email: "c3@test.dev", signupSource: src("tg_jeehub") },
      { ...base, name: "D Four", email: "d4@test.dev", signupSource: src("tg_jeehub") },
      { ...base, name: "E Five", email: "e5@test.dev", signupSource: { utm_source: "reddit", utm_campaign: "other" } },
    ]);
    const pay = (u, id, amount, extra = {}) => ({ userId: u._id, payer: "student", planId: "neet_pass", tier: "pro", days: 30, amount, orderId: `order_SRC${id}`, paymentId: `pay_SRC${id}`, status: "paid", paidAt: new Date(), ...extra });
    await Payment.create([
      pay(a, 1, 99900, { affiliateCode: "NEETWALA" }),
      pay(a, 2, 19900),
      pay(b, 3, 19900, { status: "failed" }),
      pay(d, 4, 59900, { status: "refunded", refundedAmount: 59900 }),
    ]);

    const r = await c.get("/api/admin/sources?campaign=dec_launch&days=7");
    expect(r.status).toBe(200);
    const by = Object.fromEntries(r.body.rows.map((x) => [x.source, x]));
    expect(by.tg_neetwala).toMatchObject({ signups: 2, paidStudents: 1, payments: 2, revenue: 119800, conversion: 50, creatorCodes: { NEETWALA: 1 } });
    expect(by.tg_jeehub).toMatchObject({ signups: 2, paidStudents: 0, revenue: 0 });
    expect(by.reddit).toBeUndefined();               // other campaign filtered out
    expect(r.body.totals).toMatchObject({ signups: 4, paidStudents: 1, revenue: 119800 });

    const csv = await c.get("/api/admin/sources/report.csv?campaign=dec_launch");
    expect(csv.status).toBe(200);
    expect(csv.text).toMatch(/^source,signups,paid_students/);
    expect(csv.text).toContain('"tg_neetwala",2,1,50,1198.00,"NEETWALA:1"');
  });

  it("CSV neutralises formula-looking sources", () => {
    const out = sourceCsv({ rows: [{ source: "+cmd", signups: 1, paidStudents: 0, conversion: 0, revenue: 0, creatorCodes: {} }] });
    expect(out).toContain(`"'+cmd"`);
  });
});
