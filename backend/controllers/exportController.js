// ============================================================
//  JNEET+ AI — controllers/exportController.js
//    GET /api/admin/users/:userId/export or /api/admin/users/export?email=… (admin only;
//    founder sends the file to a student who asks — DPDP right of access)
//  One JSON file with everything we hold about the signed-in student.
//  Secrets (password hash, OTP/token hashes, lock fields) are never
//  included — they are select:false on the model and also stripped here.
// ============================================================

import User from "../models/User.js";
import Chat from "../models/Chat.js";
import Note from "../models/Note.js";
import Referral from "../models/Referral.js";
import RewardGrant from "../models/RewardGrant.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import TestAttempt from "../models/TestAttempt.js";
import AiUsage from "../models/AiUsage.js";
import Payment from "../models/Payment.js";
import QuestionReport from "../models/QuestionReport.js";
import SupportMessage from "../models/SupportMessage.js";
import MistakeEntry from "../models/MistakeEntry.js";
import AttemptCoach from "../models/AttemptCoach.js";
import GrowthCoach from "../models/GrowthCoach.js";

const SECRET = /Hash$|^password$|Otp|LockedUntil$|^payLockUntil$|^failedLoginAttempts$/;
function clean(obj) {
  if (Array.isArray(obj)) return obj.map(clean);
  if (obj && typeof obj === "object" && !(obj instanceof Date) && obj.constructor?.name !== "ObjectId") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === "__v" || SECRET.test(k)) continue;
      out[k] = clean(v);
    }
    return out;
  }
  return obj;
}

export const exportMyData = async (req, res, next) => {
  try {
    // Founder 19 Dec: no self-serve button. Admin exports a student's data
    // when they ask (DPDP s.11 access request via Contact / grievance email).
    let userId = req.params.userId;
    // Email comes in the POST body, never the URL (URLs end up in logs and history).
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 254) : "";
    if (!userId && email) userId = (await User.findOne({ email }).select("_id").lean())?._id;
    if (!userId && email) return res.status(404).json({ success: false, error: "No student with that email." });
    if (!/^[a-f0-9]{24}$/i.test(String(userId ?? ""))) return res.status(400).json({ success: false, error: "Invalid user id." });
    const [user, chats, notes, attempts, usage, payments, reports, support] = await Promise.all([
      User.findById(userId).lean(),
      Chat.find({ userId }).lean(),
      Note.find({ userId }).lean(),
      TestAttempt.find({ userId }).sort({ createdAt: -1 }).lean(),
      AiUsage.find({ userId }).select("model inputTokens outputTokens createdAt").sort({ createdAt: -1 }).limit(5000).lean(),
      Payment.find({ userId }).select("tier duration amount currency status orderId paymentId paidAt validTill createdAt").lean(),
      QuestionReport.find({ userId }).select("reason note status snapshot.questionText createdAt").lean(),
      SupportMessage.find({ userId }).select("ref topic message status createdAt").lean(),
    ]);
    if (!user) return res.status(404).json({ success: false, error: "User not found." });
    const [invites, rewards, mistakes, testCoach, growthCoach] = await Promise.all([
      Referral.find({ referrerId: userId }).select("friendFirstName status countedAt createdAt").lean(),
      RewardGrant.find({ userId }).select("kind days endAfter revokedAt createdAt").lean(),
      MistakeEntry.find({ userId }).select("-userId -__v").lean(),
      AttemptCoach.find({ userId }).select("attemptId lang coach createdAt").lean(),
      GrowthCoach.find({ userId }).select("day lang coach createdAt").lean(),
    ]);
    // No answer key in the export for a test still being taken, or for an
    // All-India Mock that hasn't closed (it would leak the key to others).
    const openMocks = new Set((await AllIndiaMock.find({
      _id: { $in: attempts.filter((a) => a.allIndiaMockId).map((a) => a.allIndiaMockId) }, closesAt: { $gt: new Date() },
    }).select("_id").lean()).map((m) => String(m._id)));
    for (const a of attempts) {
      if (a.status === "submitted" && !(a.allIndiaMockId && openMocks.has(String(a.allIndiaMockId)))) continue;
      a.questions = (a.questions ?? []).map(({ correctIndex: _c, answers: _a, explanation: _e, ...q }) => q);
    }
    const data = clean({
      exportedAt: new Date().toISOString(),
      about: "Everything JNEET+ AI holds about your account. Payment card/UPI details are never stored by us (Razorpay handles them).",
      account: user, chats, notes, testAttempts: attempts, aiUsage: usage, payments, questionReports: reports, supportMessages: support,
      friendsInvited: invites, freeDayRewards: rewards, mistakeNotebook: mistakes,
      aiCoachNotes: { tests: testCoach, growth: growthCoach },
    });
    const day = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="jneet-user-data-${day}.json"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(JSON.stringify(data, null, 2));
  } catch (err) { return next(err); }
};
