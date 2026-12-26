// ============================================================
//  JNEET+ AI — models/GrowthCoach.js
//  The Growth Coach's AI text, at most ONE per student per IST day per
//  language (services/growthCoach). Study advice only — no names.
//  Deleted with the account (services/accountPurge.js).
// ============================================================

import mongoose from "mongoose";

const growthCoachSchema = new mongoose.Schema(
  {
    userId:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    day:     { type: String, required: true },                 // IST day | exam | tests done: "2026-12-12|JEE|7"
    lang:    { type: String, enum: ["english", "hinglish"], required: true },
    coach:   { type: mongoose.Schema.Types.Mixed, required: true },
    model:   { type: String, default: null },
    costInr: { type: Number, default: null },
  },
  { timestamps: true }
);

growthCoachSchema.index({ userId: 1, day: 1, lang: 1 }, { unique: true });
growthCoachSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 86400 });   // old days are not needed

export default mongoose.model("GrowthCoach", growthCoachSchema);
