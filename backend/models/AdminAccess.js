// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — models/AdminAccess.js
//  Second admin step (email OTP + separate admin password), lockout after
//  5 wrong tries, the 30-minute elevated session and the plan preview.
//  One row per admin account. Nothing here ever changes a real plan.
// ─────────────────────────────────────────────────────────────
import mongoose from "mongoose";

const adminAccessSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    otpHash:      { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    fails:        { type: Number, default: 0 },
    lockedUntil:  { type: Date, default: null },
    sessionVersion: { type: Number, default: 0 },          // bump = every elevated session ends
    preview:      { type: String, enum: [null, "free", "pro", "elite", "pass"], default: null },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("AdminAccess", adminAccessSchema);
