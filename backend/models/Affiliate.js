// ============================================================
//  JNEET+ AI — models/Affiliate.js
//  Creator / ambassador codes (founder adds them in /admin).
//  Works only on Exam Passes: student ₹50 off, creator earns a % of
//  what was actually paid (default 15%), paid by hand after the refund
//  window. Creators must be 18+ (docs/AFFILIATE_TERMS.md).
// ============================================================
import mongoose from "mongoose";

const affiliateSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true, maxlength: 80 },
    code:      { type: String, required: true },           // uppercase, 4–16 letters/digits
    percent:   { type: Number, default: 15, min: 1, max: 40 },
    active:    { type: Boolean, default: true },
    contact:   { type: String, default: "", maxlength: 200 },   // email / phone / UPI note — founder only
    adultConfirmed: { type: Boolean, required: true },      // founder checked the creator is 18+
    termsAcceptedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

affiliateSchema.index({ code: 1 }, { unique: true });

export default mongoose.model("Affiliate", affiliateSchema);
