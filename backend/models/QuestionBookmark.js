// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — models/QuestionBookmark.js
//  A question the student saved from a finished test / revision to revise
//  later. `q` is the question as it was served (answer included — never
//  sent to the client before the student answers in "Revise these").
//  Delete is soft for a short while so "Undo" restores it exactly.
// ─────────────────────────────────────────────────────────────
import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    examMode:  { type: String, enum: ["NEET", "JEE"], required: true },
    key:       { type: String, required: true },          // "bank:<id>" | "pyq:<ref>"
    subject:   { type: String, required: true },
    chapter:   { type: String, required: true },
    q:         { type: mongoose.Schema.Types.Mixed, required: true },
    attemptId: { type: mongoose.Schema.Types.ObjectId, ref: "TestAttempt", default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

bookmarkSchema.index({ userId: 1, key: 1 }, { unique: true });
bookmarkSchema.index({ userId: 1, deletedAt: 1, createdAt: -1 });

export default mongoose.model("QuestionBookmark", bookmarkSchema);
