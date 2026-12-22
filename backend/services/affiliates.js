// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/affiliates.js
//  Creator / ambassador codes (LG5). Exam Passes only:
//    student → ₹50 off, decided on the server when the order is made
//    creator → % (default 15) of the amount actually paid
//  Commission: pending → payable after the refund window (7 days) →
//  paid (founder marks it, no automatic payouts). Any refund or lost
//  chargeback cancels it; an open dispute holds it.
//  A friend invite code is not a discount — only one code per order.
// ─────────────────────────────────────────────────────────────
import Affiliate from "../models/Affiliate.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { normalizeCode } from "../utils/codes.js";

export const CREATOR_DISCOUNT = 5000;       // paise = ₹50
export const HOLD_DAYS = 7;                 // refund window before a commission is payable
const DAY_MS = 86_400_000;

/**
 * The creator code for an order, or an error to show. Never trusts a
 * price from the browser: the discount is fixed here.
 */
const emailsIn = (s) => (String(s ?? "").toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) ?? []);

export async function resolveCreatorCode(raw, plan, buyer = null) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return { creator: null };
  const code = normalizeCode(raw);
  if (!code) return { error: { status: 400, code: "BAD_CODE", message: "That code isn't valid." } };
  const a = await Affiliate.findOne({ code, active: true }).lean();
  if (!a) {
    if (await User.exists({ referralCode: code })) {
      return { error: { status: 400, code: "INVITE_CODE", message: "That's a friend invite code — it gives free Pro days after sign-up, not a discount. Creator codes give ₹50 off an Exam Pass." } };
    }
    return { error: { status: 400, code: "BAD_CODE", message: "That code isn't valid or has ended." } };
  }
  if (plan.duration !== "pass") {
    return { error: { status: 400, code: "PASS_ONLY", message: "Creator codes work on Exam Passes only." } };
  }
  // A creator can't use their own code (no self-discount, no self-commission).
  const buyerEmail = String(buyer?.email ?? "").toLowerCase();
  if (buyerEmail && emailsIn(a.contact).includes(buyerEmail)) {
    return { error: { status: 400, code: "OWN_CODE", message: "You can't use your own creator code." } };
  }
  return { creator: { id: a._id, code: a.code, percent: a.percent, discount: CREATOR_DISCOUNT } };
}

/** Plan applied: the commission starts (once). */
export async function startCommission(doc) {
  if (!doc?.affiliateId || doc.status === "refunded") return;
  const percent = doc.commission?.percent ?? 15;
  const paidAt = doc.paidAt ?? doc.appliedAt ?? new Date();
  await Payment.updateOne(
    { _id: doc._id, affiliateId: { $ne: null }, "commission.status": { $exists: false } },
    { $set: { commission: { percent, amount: Math.round((doc.amount * percent) / 100), status: "pending",
      payableAt: new Date(new Date(paidAt).getTime() + HOLD_DAYS * DAY_MS) } } }
  );
}

/** Any refund / lost chargeback cancels the commission (flagged if already paid out). */
export async function cancelCommission(paymentId, reason) {
  const p = await Payment.findById(paymentId).select("affiliateId commission").lean();
  if (!p?.affiliateId || p.commission?.status === "cancelled") return;
  const c = p.commission ?? {};
  await Payment.updateOne({ _id: paymentId }, {
    $set: { commission: { ...c, percent: c.percent ?? 15, amount: c.amount ?? 0, status: "cancelled", cancelledAt: new Date(),
      cancelReason: reason, ...(c.status === "paid" ? { paidAfterCancel: true } : {}) } },
  });
}

/** What the founder sees for one sale. */
export function commissionState(p, now = new Date()) {
  const c = p.commission;
  if (!c?.status) return p.status === "refunded" ? "cancelled" : "not started";
  if (c.status !== "pending") return c.status;
  if (p.status === "refunded") return "cancelled";
  if (p.flag === "dispute") return "on hold";
  return new Date(c.payableAt) <= now ? "payable" : "pending";
}

const rupees = (paise) => Math.round(paise) / 100;

export async function affiliateReport(now = new Date()) {
  const affiliates = await Affiliate.find().sort({ createdAt: -1 }).lean();
  const sales = await Payment.find({ affiliateId: { $ne: null }, $or: [{ appliedAt: { $ne: null } }, { status: "refunded" }] })
    .select("affiliateId affiliateCode planId amount listAmount discount status flag paidAt appliedAt orderId commission createdAt").sort({ createdAt: -1 }).lean();
  const by = new Map(affiliates.map((a) => [String(a._id), { ...a, sales: 0, refunds: 0, paidRupees: 0, pending: 0, payable: 0, onHold: 0, paidOut: 0, cancelled: 0, clawback: 0 }]));
  for (const s of sales) {
    const row = by.get(String(s.affiliateId));
    if (!row) continue;
    const state = commissionState(s, now);
    const amt = s.commission?.amount ?? 0;
    if (s.status === "refunded") row.refunds += 1;
    else { row.sales += 1; row.paidRupees += s.amount; }
    if (state === "pending") row.pending += amt;
    else if (state === "payable") row.payable += amt;
    else if (state === "on hold") row.onHold += amt;
    else if (state === "paid") row.paidOut += amt;
    else if (state === "cancelled") { row.cancelled += amt; if (s.commission?.paidAfterCancel) row.clawback += amt; }
  }
  return {
    holdDays: HOLD_DAYS,
    discountRupees: rupees(CREATOR_DISCOUNT),
    affiliates: [...by.values()].map((r) => ({
      id: r._id, name: r.name, code: r.code, percent: r.percent, active: r.active, contact: r.contact, createdAt: r.createdAt,
      sales: r.sales, refunds: r.refunds, paidRupees: rupees(r.paidRupees),
      commission: { pending: rupees(r.pending), payable: rupees(r.payable), onHold: rupees(r.onHold), paid: rupees(r.paidOut), cancelled: rupees(r.cancelled), clawback: rupees(r.clawback) },
    })),
    sales: sales.slice(0, 300).map((s) => ({
      paymentId: s._id, orderId: s.orderId, code: s.affiliateCode, planId: s.planId, at: s.paidAt ?? s.appliedAt ?? s.createdAt,
      listRupees: rupees(s.listAmount ?? s.amount + (s.discount ?? 0)), discountRupees: rupees(s.discount ?? 0), paidRupees: rupees(s.amount),
      commissionRupees: rupees(s.commission?.amount ?? 0), state: commissionState(s, now), payableAt: s.commission?.payableAt ?? null, paidOutAt: s.commission?.paidAt ?? null,
    })),
  };
}

const csvCell = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;          // no formula injection in Excel
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const istDay = (d) => (d ? new Date(new Date(d).getTime() + 330 * 60_000).toISOString().slice(0, 10) : "");

export async function affiliateCsv(now = new Date()) {
  const affiliates = new Map((await Affiliate.find().lean()).map((a) => [String(a._id), a]));
  const sales = await Payment.find({ affiliateId: { $ne: null }, $or: [{ appliedAt: { $ne: null } }, { status: "refunded" }] }).sort({ createdAt: 1 }).lean();
  const head = ["date_ist", "creator", "code", "percent", "order_id", "plan", "list_rs", "discount_rs", "paid_rs", "payment_status", "commission_rs", "commission_status", "payable_from_ist", "paid_out_ist"];
  const rows = sales.map((s) => {
    const a = affiliates.get(String(s.affiliateId));
    return [istDay(s.paidAt ?? s.appliedAt ?? s.createdAt), a?.name ?? "", s.affiliateCode, s.commission?.percent ?? a?.percent ?? "", s.orderId, s.planId,
      rupees(s.listAmount ?? s.amount + (s.discount ?? 0)), rupees(s.discount ?? 0), rupees(s.amount), s.status,
      rupees(s.commission?.amount ?? 0), commissionState(s, now), istDay(s.commission?.payableAt), istDay(s.commission?.paidAt)];
  });
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

/** Founder paid these out by hand: only payable ones change. */
export async function markCommissionsPaid(paymentIds, now = new Date()) {
  const r = await Payment.updateMany(
    { _id: { $in: paymentIds }, affiliateId: { $ne: null }, status: { $ne: "refunded" }, flag: { $ne: "dispute" },
      "commission.status": "pending", "commission.payableAt": { $lte: now } },
    { $set: { "commission.status": "paid", "commission.paidAt": now } }
  );
  return r.modifiedCount;
}

/** Creator codes and invite codes share one space. */
export async function createAffiliate(data) {
  const code = normalizeCode(data.code);
  if (!code) return { error: "Code must be 4–16 letters or digits." };
  if (await User.exists({ referralCode: code })) return { error: "A student already uses this code as an invite code. Pick another." };
  try {
    const a = await Affiliate.create({ ...data, code, termsAcceptedAt: data.adultConfirmed ? new Date() : null });
    return { affiliate: a.toObject() };
  } catch (err) {
    if (err?.code === 11000) return { error: "This code already exists." };
    throw err;
  }
}
