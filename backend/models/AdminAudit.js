// ============================================================
//  JNEET+ AI — models/AdminAudit.js
//  One row per founder /api/admin request (who, what, when, result).
//  No request bodies, no student data — only the action. Kept 1 year.
// ============================================================
import mongoose from "mongoose";

const adminAuditSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    method:  { type: String, required: true },
    path:    { type: String, required: true },     // e.g. "/api/admin/reports/:questionId"
    target:  { type: String, default: null },      // the id in the URL, if any
    status:  { type: Number, default: null },
    ipHash:  { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

adminAuditSchema.index({ createdAt: -1 });
adminAuditSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

export default mongoose.model("AdminAudit", adminAuditSchema);
