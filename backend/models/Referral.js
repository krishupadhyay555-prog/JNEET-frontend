// ============================================================
//  JNEET+ AI — models/Referral.js
//  One row per friend who signed up with an invite code.
//  pending  → verified email, no test finished yet
//  counted  → finished 1 test: rewards given
//  flagged  → looks like the same person (email pattern / network) — founder decides
//  blocked  → same device as the inviter, or a throwaway email: never counts
//  over_limit → inviter already had 20 friends counted this month
//  revoked  → founder revoked it (rewards taken back)
// ============================================================
import mongoose from "mongoose";

export const REFERRAL_STATUSES = ["pending", "counted", "flagged", "blocked", "over_limit", "revoked"];

const referralSchema = new mongoose.Schema(
  {
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    friendId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    code:       { type: String, required: true },
    friendFirstName: { type: String, default: "" },   // shown to the inviter — first name only
    status:     { type: String, enum: REFERRAL_STATUSES, default: "pending" },
    reason:     { type: String, default: null },       // why flagged / blocked / revoked
    countedAt:  { type: Date, default: null },
    revokedAt:  { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

referralSchema.index({ friendId: 1 }, { unique: true });           // a student can be invited only once
referralSchema.index({ referrerId: 1, createdAt: -1 });
referralSchema.index({ referrerId: 1, status: 1, countedAt: -1 });
referralSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Referral", referralSchema);
