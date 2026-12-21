// ============================================================
//  JNEET+ AI — models/TelegramPost.js
//  One row per quiz the Telegram bot posted (never repeats a question),
//  plus "slot" rows used as a lock so two server copies never post twice.
// ============================================================
import mongoose from "mongoose";

const telegramPostSchema = new mongoose.Schema(
  {
    _id:        { type: String },                 // "q:<questionId>" or "slot:<key>"
    kind:       { type: String, enum: ["quiz", "slot"], required: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, default: null },
    messageId:  { type: Number, default: null },
    postedAt:   { type: Date, default: Date.now },
  },
  { versionKey: false }
);
telegramPostSchema.index({ kind: 1, postedAt: -1 });

export default mongoose.models.TelegramPost || mongoose.model("TelegramPost", telegramPostSchema);
