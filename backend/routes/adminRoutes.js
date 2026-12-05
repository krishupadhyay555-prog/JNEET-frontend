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
import { buildAdminStats } from "../services/adminStats.js";
import { validate } from "../middleware/validate.js";
import { updateReportSchema } from "../schemas/testSchemas.js";
import { listReports, updateReports } from "../controllers/reportController.js";
import { listMessages, updateMessage } from "../controllers/supportController.js";
import { updateSupportSchema } from "../schemas/supportSchemas.js";
import { auditAdmin } from "../middleware/adminAudit.js";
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
router.get("/audit", async (req, res, next) => {
  try {
    const rows = await AdminAudit.find().sort({ createdAt: -1 }).limit(200).select("-ipHash").lean();
    return res.json({ success: true, rows });
  } catch (err) { return next(err); }
});

export default router;
