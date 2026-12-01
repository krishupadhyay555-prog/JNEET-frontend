// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — models/StudyProfile.js
//  Cache of one student's compact study profile (services/studyProfile.js).
//  Study numbers only — no name, email, DOB, device, location or payment
//  data. Rebuilt whenever the student submits or answers; deleted when
//  they turn off "AI remembers my study progress" or delete the account.
// ─────────────────────────────────────────────────────────────
import mongoose from "mongoose";

const studyProfileSchema = new mongoose.Schema(
  {
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    examMode: { type: String, enum: ["NEET", "JEE"], required: true },
    version:  { type: Number, default: 1 },
    data:     { type: mongoose.Schema.Types.Mixed, default: null },
    text:     { type: String, default: "" },
    builtAt:  { type: Date, default: Date.now },
    stale:    { type: Boolean, default: false },
    openAllIndiaUntil: { type: Date, default: null },   // rebuild once this All-India Mock closes
  },
  { minimize: false }
);

export default mongoose.models.StudyProfile || mongoose.model("StudyProfile", studyProfileSchema);
