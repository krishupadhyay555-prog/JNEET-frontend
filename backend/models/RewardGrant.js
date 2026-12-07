// ============================================================
//  JNEET+ AI — models/RewardGrant.js
//  Free Pro days given by the invite programme. Each row remembers
//  exactly how much time it added, so the founder can take it back.
//  friend   → 7 days to the friend when they count
//  referrer → 1 month to the inviter per 3 counted friends
//  capped   → a 3-friend step reached after the 6-months-a-year cap (0 days)
// ============================================================
import mongoose from "mongoose";

const rewardGrantSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    kind:       { type: String, enum: ["friend", "referrer", "capped"], required: true },
    days:       { type: Number, required: true },
    referralIds:{ type: [mongoose.Schema.Types.ObjectId], default: [] },
    addedMs:    { type: Number, default: 0 },        // time actually added to planExpiresAt
    planBefore: { type: String, default: null },
    endBefore:  { type: Date, default: null },
    endAfter:   { type: Date, default: null },
    revokedAt:  { type: Date, default: null },
    step:       { type: Number, default: undefined },  // referrer/capped: which 3-friend step (0, 1, 2…); removed on revoke
  },
  { timestamps: true, versionKey: false }
);

rewardGrantSchema.index({ userId: 1, kind: 1, createdAt: -1 });
// One friend reward per referral (a retry can't give it twice).
rewardGrantSchema.index({ kind: 1, referralIds: 1 }, { unique: true, partialFilterExpression: { kind: "friend" } });

// One payout per 3-friend step (two friends counting at once can't pay a step twice).
rewardGrantSchema.index({ userId: 1, step: 1 }, { unique: true, partialFilterExpression: { step: { $exists: true } } });

export default mongoose.model("RewardGrant", rewardGrantSchema);
