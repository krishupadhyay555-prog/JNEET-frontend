import AiSwitch from "../models/AiSwitch.js";
import { refreshAiSwitch, aiSwitchStatus, todaysSpendInr } from "../services/ai/budget.js";
// ============================================================
//  JNEET+ AI — routes/adminRoutes.js  (mounted at /api/admin)
//  Founder-only. protect + requireAdmin are applied in app.js, so a
//  non-admin (or a logged-out visitor) only ever sees 401/404.
//    GET   /api/admin/stats                    live dashboard numbers (read-only)
//    GET   /api/admin/reports?status=open      questions reported by students
//    PATCH /api/admin/reports/:questionId      mark them fixed / dismissed / open
//    GET   /api/admin/support?status=open      Contact-form inbox
//    PATCH /api/admin/support/:id              open / close a message
//    GET   /api/admin/sources?campaign=dec_launch&days=30  sign-ups → paid per ad source (+ report.csv)
//    GET   /api/admin/audit                    last 200 admin actions (every request is logged)
// ============================================================

import { exportMyData } from "../controllers/exportController.js";
import { Router } from "express";
import { buildAdminStats, maskEmail } from "../services/adminStats.js";
import { validate } from "../middleware/validate.js";
import { updateReportSchema } from "../schemas/testSchemas.js";
import { listReports, updateReports } from "../controllers/reportController.js";
import { listMessages, updateMessage } from "../controllers/supportController.js";
import { updateSupportSchema } from "../schemas/supportSchemas.js";
import { auditAdmin } from "../middleware/adminAudit.js";
import User from "../models/User.js";
import Referral, { REFERRAL_STATUSES } from "../models/Referral.js";
import { approveReferral, revokeReferral } from "../services/referrals.js";
import { z } from "zod";
import Affiliate from "../models/Affiliate.js";
import { affiliateReport, affiliateCsv, createAffiliate, markCommissionsPaid } from "../services/affiliates.js";
import AdminAudit from "../models/AdminAudit.js";
import { sourceReport, sourceCsv } from "../services/sourceReport.js";
import { GRACE_DAYS } from "../services/accountPurge.js";

const router = Router();
router.use(auditAdmin);   // every founder action is logged (AdminAudit)

// DPDP access request: founder downloads one student's data and emails it to them.
router.post("/users/export", exportMyData);           // body { email } — never in the URL
router.get("/users/:userId/export", exportMyData);

// Instant AI on/off (no redeploy). Every change is in the admin audit log.
router.get("/ai-switch", async (req, res, next) => {
  try {
    await refreshAiSwitch(true);
    const d = await AiSwitch.findById("global").lean();
    res.json({ success: true, ...aiSwitchStatus(), reason: d?.reason ?? "", changedAt: d?.updatedAt ?? null, todaySpendInr: await todaysSpendInr() });
  } catch (err) { next(err); }
});
router.post("/ai-switch", async (req, res, next) => {
  try {
    if (typeof req.body?.paused !== "boolean") return res.status(400).json({ success: false, error: "paused must be true or false." });
    const reason = String(req.body.reason ?? "").slice(0, 200);
    await AiSwitch.updateOne({ _id: "global" }, { $set: { paused: req.body.paused, reason, by: req.user.email ?? "" } }, { upsert: true });
    await refreshAiSwitch(true);
    res.json({ success: true, ...aiSwitchStatus() });
  } catch (err) { next(err); }
});

router.get("/stats", async (req, res, next) => {
  try {
    return res.json({ success: true, stats: await buildAdminStats() });
  } catch (err) { return next(err); }
});

// Ad report: sign-ups → paid students → revenue per utm_source (Telegram / Reddit channels).
const sourceQuery = z.object({
  campaign: z.string().trim().max(60).regex(/^[\w.\-+ ]*$/).optional().catch(undefined),
  days: z.coerce.number().int().min(1).max(365).optional().catch(undefined),
});
router.get("/sources", async (req, res, next) => {
  try { return res.json({ success: true, ...(await sourceReport(sourceQuery.parse(req.query))) }); } catch (err) { return next(err); }
});
router.get("/sources/report.csv", async (req, res, next) => {
  try {
    const report = await sourceReport(sourceQuery.parse(req.query));
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="jneet-sources-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(sourceCsv(report));
  } catch (err) { return next(err); }
});

router.get("/reports", listReports);
router.patch("/reports/:questionId", validate(updateReportSchema), updateReports);
router.get("/support", listMessages);
router.patch("/support/:id", validate(updateSupportSchema), updateMessage);
// Invite programme: flagged / all referrals, approve or revoke.
router.get("/referrals", async (req, res, next) => {
  try {
    const status = REFERRAL_STATUSES.includes(req.query.status) ? req.query.status : null;
    const rows = await Referral.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(200).lean();
    const ids = [...new Set(rows.flatMap((r) => [String(r.referrerId), String(r.friendId)]))];
    const users = new Map((await User.find({ _id: { $in: ids } }).select("email name").lean()).map((u) => [String(u._id), u]));
    const counts = await Referral.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
    return res.json({ success: true, counts: Object.fromEntries(counts.map((c) => [c._id, c.n])), rows: rows.map((r) => ({
      id: r._id, status: r.status, reason: r.reason, code: r.code, createdAt: r.createdAt, countedAt: r.countedAt,
      inviter: maskEmail(users.get(String(r.referrerId))?.email), friend: maskEmail(users.get(String(r.friendId))?.email),
    })) });
  } catch (err) { return next(err); }
});
// Undo a student's own "Delete account" inside the 30-day grace: the
// account was only deactivated, so turning it back on restores everything.
const restoreSchema = z.object({ email: z.string().trim().email().max(254) });
router.post("/users/restore", validate(restoreSchema), async (req, res, next) => {
  try {
    const email = req.body.email.toLowerCase();
    const user = await User.findOne({ email }).select("_id deletedAt").lean();
    if (!user) return res.status(404).json({ success: false, error: "No account with that email (it may already be erased)." });
    if (!user.deletedAt) return res.status(409).json({ success: false, error: "This account was not deleted." });
    if (Date.now() - new Date(user.deletedAt).getTime() > GRACE_DAYS * 86_400_000) {
      return res.status(409).json({ success: false, error: `The ${GRACE_DAYS}-day grace period is over.` });
    }
    await User.updateOne({ _id: user._id, deletedAt: user.deletedAt }, { $set: { isActive: true, deletedAt: null } });
    return res.json({ success: true });
  } catch (err) { return next(err); }
});

router.post("/referrals/:id/approve", async (req, res, next) => {
  try {
    const r = await approveReferral(req.params.id);
    if (!r) return res.status(409).json({ success: false, error: "Only flagged, blocked or over-limit referrals can be approved." });
    return res.json({ success: true });
  } catch (err) { return next(err); }
});
router.post("/referrals/:id/revoke", async (req, res, next) => {
  try {
    const r = await revokeReferral(req.params.id);
    if (!r) return res.status(409).json({ success: false, error: "Already revoked." });
    return res.json({ success: true });
  } catch (err) { return next(err); }
});

// Creator (affiliate) codes — Exam Passes only. No automatic payouts.
const affiliateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().min(4).max(16).regex(/^[A-Za-z0-9]+$/, "Code: 4–16 letters or digits"),
  percent: z.number().int().min(1).max(40).default(15),
  contact: z.string().trim().max(200).optional().default(""),
  active: z.boolean().default(true),
  adultConfirmed: z.literal(true, { errorMap: () => ({ message: "Creators must be 18+ (confirm you checked)" }) }),
}).strict();
const affiliatePatchSchema = z.object({
  active: z.boolean().optional(), percent: z.number().int().min(1).max(40).optional(),
  contact: z.string().trim().max(200).optional(), name: z.string().trim().min(2).max(80).optional(),
}).strict().refine((v) => Object.keys(v).length > 0, { message: "Nothing to change" });
const markPaidSchema = z.object({ paymentIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(500) }).strict();

router.get("/affiliates", async (req, res, next) => {
  try { return res.json({ success: true, ...(await affiliateReport()) }); } catch (err) { return next(err); }
});
router.get("/affiliates/report.csv", async (req, res, next) => {
  try {
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="jneet-affiliates-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(await affiliateCsv());
  } catch (err) { return next(err); }
});
router.post("/affiliates", validate(affiliateSchema), async (req, res, next) => {
  try {
    const r = await createAffiliate(req.body);
    if (r.error) return res.status(409).json({ success: false, error: r.error });
    return res.status(201).json({ success: true, affiliate: r.affiliate });
  } catch (err) { return next(err); }
});
router.patch("/affiliates/:id", validate(affiliatePatchSchema), async (req, res, next) => {
  try {
    const a = await Affiliate.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true }).lean();
    if (!a) return res.status(404).json({ success: false, error: "Not found." });
    return res.json({ success: true, affiliate: a });
  } catch (err) { return next(err); }
});
router.post("/affiliates/commissions/mark-paid", validate(markPaidSchema), async (req, res, next) => {
  try { return res.json({ success: true, marked: await markCommissionsPaid(req.body.paymentIds) }); } catch (err) { return next(err); }
});

router.get("/audit", async (req, res, next) => {
  try {
    const rows = await AdminAudit.find().sort({ createdAt: -1 }).limit(200).select("-ipHash").lean();
    return res.json({ success: true, rows });
  } catch (err) { return next(err); }
});

export default router;
