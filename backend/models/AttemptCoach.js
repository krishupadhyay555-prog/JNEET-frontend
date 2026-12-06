// ============================================================
//  JNEET+ AI — models/AttemptCoach.js
//  Cached AI coach for one submitted test attempt + language
//  (services/analysisCoach.js). Holds only the checked coach text —
//  every number in it came from our own scoring.
// ============================================================
import mongoose from "mongoose";

const attemptCoachSchema = new mongoose.Schema(
  {
    attemptId: { type: mongoose.Schema.Types.ObjectId, ref: "TestAttempt", required: true },
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    lang:      { type: String, enum: ["english", "hinglish"], required: true },
    source:    { type: String, enum: ["ai"], default: "ai" },
    coach:     { type: mongoose.Schema.Types.Mixed, required: true },
    model:     { type: String, default: null },
    costInr:   { type: Number, default: null },
  },
  { timestamps: true }
);

attemptCoachSchema.index({ attemptId: 1, lang: 1 }, { unique: true });

export default mongoose.model("AttemptCoach", attemptCoachSchema);
