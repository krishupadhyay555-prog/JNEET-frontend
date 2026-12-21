// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/sourceReport.js
//  Founder ad report: for each ad source (utm_source, else src,
//  else "direct") → sign-ups, paying students, net revenue and
//  creator codes used. Lets the founder keep the Telegram /
//  Reddit channels that bring PAID students and stop the rest.
//  Read-only. Money = amount actually paid minus refunds (paise).
// ─────────────────────────────────────────────────────────────
import User from "../models/User.js";
import Payment from "../models/Payment.js";

const DAY_MS = 86_400_000;
const keyOf = (s) => (s?.utm_source || s?.src || "direct").toLowerCase();

export async function sourceReport({ campaign = "", days = 30 } = {}) {
  const since = new Date(Date.now() - days * DAY_MS);
  const match = { createdAt: { $gte: since } };
  if (campaign) match["signupSource.utm_campaign"] = campaign;
  const users = await User.find(match, { signupSource: 1 }).lean();

  const rows = new Map();
  const userKey = new Map();
  for (const u of users) {
    const k = keyOf(u.signupSource);
    userKey.set(String(u._id), k);
    if (!rows.has(k)) rows.set(k, { source: k, signups: 0, paidStudents: 0, payments: 0, revenue: 0, creatorCodes: {} });
    rows.get(k).signups += 1;
  }

  const pays = users.length
    ? await Payment.find(
      { userId: { $in: users.map((u) => u._id) }, status: { $in: ["paid", "refunded"] } },
      { userId: 1, amount: 1, refundedAmount: 1, status: 1, affiliateCode: 1 },
    ).lean()
    : [];
  const payers = new Map();
  for (const p of pays) {
    const k = userKey.get(String(p.userId));
    const r = rows.get(k);
    const net = Math.max(0, (p.amount || 0) - (p.refundedAmount || 0));
    if (p.status === "refunded" && net === 0) continue;
    r.payments += 1;
    r.revenue += net;
    if (p.affiliateCode) r.creatorCodes[p.affiliateCode] = (r.creatorCodes[p.affiliateCode] || 0) + 1;
    if (!payers.has(k)) payers.set(k, new Set());
    payers.get(k).add(String(p.userId));
  }
  for (const [k, set] of payers) rows.get(k).paidStudents = set.size;

  const list = [...rows.values()]
    .map((r) => ({ ...r, conversion: r.signups ? Math.round((r.paidStudents / r.signups) * 1000) / 10 : 0 }))
    .sort((a, b) => b.revenue - a.revenue || b.signups - a.signups);
  const totals = list.reduce((t, r) => ({
    signups: t.signups + r.signups, paidStudents: t.paidStudents + r.paidStudents, revenue: t.revenue + r.revenue,
  }), { signups: 0, paidStudents: 0, revenue: 0 });
  return { campaign: campaign || null, days, since, rows: list, totals };
}

export function sourceCsv(report) {
  const esc = (v) => { const t = String(v); return `"${(/^[=+\-@]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
  const lines = [["source", "signups", "paid_students", "conversion_pct", "revenue_inr", "creator_codes"].join(",")];
  for (const r of report.rows) {
    const codes = Object.entries(r.creatorCodes).map(([c, n]) => `${c}:${n}`).join(" ");
    lines.push([esc(r.source), r.signups, r.paidStudents, r.conversion, (r.revenue / 100).toFixed(2), esc(codes)].join(","));
  }
  return lines.join("\n") + "\n";
}
