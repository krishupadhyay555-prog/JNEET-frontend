// ============================================================
//  JNEET+ AI — routes/adminRoutes.js  (mounted at /api/admin)
//  Founder-only. protect + requireAdmin are applied in app.js, so a
//  non-admin (or a logged-out visitor) only ever sees 401/404.
//    GET   /api/admin/stats                    live dashboard numbers (read-only)
//    GET   /api/admin/reports?status=open      questions reported by students
//    PATCH /api/admin/reports/:questionId      mark them fixed / dismissed / open
//    GET   /api/admin/support?status=open      Contact-form inbox
//    PATCH /api/admin/support/:id              open / close a message
//    GET   /api/admin/audit                    last 200 admin actions (every request is logged)
// ============================================================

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
import AdminAudit from "../models/AdminAudit.js";

const router = Router();
router.use(auditAdmin);   // every founder action is logged (AdminAudit)

router.get("/stats", async (req, res, next) => {
  try {
    return res.json({ success: true, stats: await buildAdminStats() });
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

router.get("/audit", async (req, res, next) => {
  try {
    const rows = await AdminAudit.find().sort({ createdAt: -1 }).limit(200).select("-ipHash").lean();
    return res.json({ success: true, rows });
  } catch (err) { return next(err); }
});

export default router;
