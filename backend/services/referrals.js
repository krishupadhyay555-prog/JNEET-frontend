// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/referrals.js
//  Invite friends (D21). A friend COUNTS only after they verify their
//  email AND finish one test (chapter test, full mock, All-India or a
//  claimed Free Mock) — never on sign-up alone.
//    friend  → 7 days of Pro when they count
//    inviter → 1 month of Pro per 3 counted friends (max 6 months / year)
//  Rewards extend the plan end on the server; a paid pass keeps its own
//  end date and the free days are added after it. Abuse checks: no self
//  invite, same device = blocked, throwaway email = blocked, look-alike
//  email or same-network clusters = flagged for the founder, max 20
//  counted friends per inviter per month. The founder can revoke.
// ─────────────────────────────────────────────────────────────
import User from "../models/User.js";
import Referral from "../models/Referral.js";
import RewardGrant from "../models/RewardGrant.js";
import Affiliate from "../models/Affiliate.js";
import TestAttempt from "../models/TestAttempt.js";
import { effectivePlan } from "../utils/plan.js";
import { computeNewPeriod } from "./payments/billing.js";
import { isDisposableEmail } from "../utils/disposableEmails.js";
import { normalizeEmail } from "../utils/email.js";
import { makeReferralCode, normalizeCode, firstName } from "../utils/codes.js";

// Founder 12 Dec (FINAL): exclusive December launch offer, one time only.
// Invite 3 friends → when all 3 verify + finish a test, inviter gets 7 days
// of Pro ONCE; each friend gets 5 days. Ends 31 Dec 2026 23:59 IST.
export const FRIEND_DAYS = 5;
export const REFERRER_DAYS = 7;
export const FRIENDS_PER_REWARD = 3;
export const MAX_REWARDS_TOTAL = 1;      // once per account, ever
export const MAX_COUNTED_TOTAL = 3;      // 4th friend onwards: no reward
export const MAX_COUNTED_PER_MONTH = MAX_COUNTED_TOTAL; // old name, kept for imports
export const offerEndsAt = () => new Date(process.env.REFERRAL_OFFER_ENDS || "2026-12-31T18:29:59.999Z");
export const offerOpen = (now = new Date()) => now <= offerEndsAt();
export const MIN_ANSWERED = 5;          // a "finished test" needs at least 5 answered questions (no empty submits)
const DAY_MS = 86_400_000;
const PUBLIC_DOMAINS = new Set(["gmail.com", "googlemail.com", "yahoo.com", "yahoo.in", "yahoo.co.in", "outlook.com", "hotmail.com",
  "live.com", "icloud.com", "me.com", "rediffmail.com", "proton.me", "protonmail.com", "zoho.com", "aol.com", "msn.com"]);

// ── Codes ────────────────────────────────────────────────────────
async function codeTaken(code) {
  if (await User.exists({ referralCode: code })) return true;
  return Boolean(await Affiliate.exists({ code }));
}

/** The student's own invite code (made once, on first use). */
export async function ensureReferralCode(userId) {
  const u = await User.findById(userId).select("name referralCode").lean();
  if (!u) return null;
  if (u.referralCode) return u.referralCode;
  for (let i = 0; i < 8; i += 1) {
    const code = makeReferralCode(u.name, i < 5 ? 2 : 3);
    if (await codeTaken(code)) continue;
    try {
      const r = await User.findOneAndUpdate({ _id: userId, referralCode: { $exists: false } }, { $set: { referralCode: code } }, { new: true }).select("referralCode").lean();
      if (r) return r.referralCode;
      return (await User.findById(userId).select("referralCode").lean())?.referralCode ?? null;
    } catch (err) {
      if (err?.code !== 11000) throw err;            // same code made at the same instant: try another
    }
  }
  throw new Error("could not make a referral code");
}

/** Public lookup for /r/CODE and the sign-up banner. */
export async function lookupCode(raw) {
  const code = normalizeCode(raw);
  if (!code) return null;
  const u = await User.findOne({ referralCode: code, isActive: { $ne: false } }).select("name").lean();
  if (u) return offerOpen() ? { kind: "referral", code, inviter: firstName(u.name), friendDays: FRIEND_DAYS } : null;
  const a = await Affiliate.findOne({ code, active: true }).select("code").lean();
  if (a) return { kind: "affiliate", code, discount: 5000, passesOnly: true };
  return null;
}

// ── Sign-up ──────────────────────────────────────────────────────
/** Remembers the code on the new (still unverified) account. */
export async function attachCodeAtSignup(user, rawCode) {
  const code = normalizeCode(rawCode);
  if (!code) return;
  const inviter = await User.findOne({ referralCode: code }).select("_id emailNormalized").lean();
  if (inviter) {
    if (String(inviter._id) === String(user._id) || inviter.emailNormalized === user.emailNormalized) return; // no self-invite
    user.referredBy = { code, userId: inviter._id };
    return;
  }
  if (await Affiliate.exists({ code, active: true })) user.affiliateRef = code;
}

/** Email verified: the invite becomes a pending referral. */
export async function onEmailVerified(user) {
  if (!user?.referredBy?.userId) return null;
  try {
    return await Referral.create({
      referrerId: user.referredBy.userId, friendId: user._id, code: user.referredBy.code,
      friendFirstName: firstName(user.name),
    });
  } catch (err) {
    if (err?.code === 11000) return null;
    throw err;
  }
}

// ── Abuse checks ─────────────────────────────────────────────────
const localKey = (email) => {
  const n = normalizeEmail(email);
  const at = n.lastIndexOf("@");
  return { local: n.slice(0, at).replace(/[\d._\-+]/g, ""), domain: n.slice(at + 1) };
};

/** null = fine; otherwise { status: "blocked" | "flagged", reason }. */
export async function abuseCheck(friend, inviter) {
  if (String(friend._id) === String(inviter._id)) return { status: "blocked", reason: "self-invite" };
  if (isDisposableEmail(friend.email)) return { status: "blocked", reason: "throwaway email" };
  if (friend.signupDevice && friend.signupDevice === inviter.signupDevice) return { status: "blocked", reason: "same device as the inviter" };

  const f = localKey(friend.email); const i = localKey(inviter.email);
  if (f.local && f.local.length >= 3 && f.local === i.local) return { status: "flagged", reason: "email looks like the inviter's" };
  if (f.domain === i.domain && !PUBLIC_DOMAINS.has(f.domain)) return { status: "flagged", reason: `same private email domain (${f.domain})` };

  // Several friends of one inviter from the same network with near-identical emails.
  const others = await Referral.find({ referrerId: inviter._id, friendId: { $ne: friend._id } }).select("friendId").lean();
  if (others.length) {
    const users = await User.find({ _id: { $in: others.map((o) => o.friendId) } }).select("email +signupNet").lean();
    const sameLocal = users.filter((u) => f.local.length >= 3 && localKey(u.email).local === f.local).length;
    if (sameLocal >= 1) return { status: "flagged", reason: "several friends with look-alike emails" };
    const sameNet = friend.signupNet ? users.filter((u) => u.signupNet === friend.signupNet).length : 0;
    if (sameNet >= 2 && friend.signupNet === inviter.signupNet) return { status: "flagged", reason: "many friends from the inviter's network" };
  }
  return null;
}

// ── Plan days ────────────────────────────────────────────────────
/** Adds free Pro days on the server. Paid passes keep their end; the days go after it. */
export async function grantDays(userId, days, { kind, referralIds = [], grantId = null } = {}) {
  const now = new Date();
  // grantId: a row already claimed by settleInviter (so two runs can't both pay one step).
  const save = (fields) => (grantId
    ? RewardGrant.findByIdAndUpdate(grantId, { $set: fields }, { new: true })
    : RewardGrant.create({ userId, kind, days, referralIds, ...fields }));
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const user = await User.findById(userId).select("plan planExpiresAt").lean();
    if (!user) return null;
    const before = effectivePlan(user, now);
    // Manual grant with no end date: nothing to extend (never put an end on it).
    if (before !== "free" && !user.planExpiresAt) {
      return save({ addedMs: 0, planBefore: before });
    }
    const period = computeNewPeriod(user, "pro", days, now);
    const endBefore = before === "free" ? null : new Date(user.planExpiresAt);
    const addedMs = period.end.getTime() - (endBefore ? endBefore.getTime() : now.getTime());
    const upd = await User.updateOne(
      { _id: userId, plan: user.plan ?? { $in: [null, "free"] }, planExpiresAt: user.planExpiresAt ?? null },
      { $set: { plan: period.tier, planExpiresAt: period.end } }
    );
    if (upd.modifiedCount === 1) {
      return save({ addedMs, planBefore: before, endBefore, endAfter: period.end });
    }
  }
  throw new Error("reward update kept conflicting");
}

/** Takes back exactly the time one grant added (never below today). */
export async function takeBackGrant(grant) {
  const g = await RewardGrant.findOneAndUpdate({ _id: grant._id, revokedAt: null }, { $set: { revokedAt: new Date() }, $unset: { step: "" } }, { new: true }).lean();
  if (!g || !g.addedMs) return;
  const now = new Date();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const user = await User.findById(g.userId).select("plan planExpiresAt").lean();
    if (!user || effectivePlan(user, now) === "free" || !user.planExpiresAt) return;
    const end = new Date(new Date(user.planExpiresAt).getTime() - g.addedMs);
    const set = end <= now ? { plan: "free", planExpiresAt: null } : { planExpiresAt: end };
    const upd = await User.updateOne({ _id: user._id, plan: user.plan, planExpiresAt: user.planExpiresAt }, { $set: set });
    if (upd.modifiedCount === 1) return;
  }
}

// ── Counting ─────────────────────────────────────────────────────

/** Gives the inviter REFERRER_DAYS once, after FRIENDS_PER_REWARD counted friends. */
export async function settleInviter(referrerId) {
  const counted = await Referral.find({ referrerId, status: "counted" }).sort({ countedAt: 1 }).select("_id").lean();
  const steps = await RewardGrant.find({ userId: referrerId, kind: { $in: ["referrer", "capped"] }, revokedAt: null }).lean();
  const owed = Math.floor(counted.length / FRIENDS_PER_REWARD) - steps.length;
  for (let i = 0; i < owed; i += 1) {
    const n = steps.length + i;
    const ids = counted.slice(n * FRIENDS_PER_REWARD, (n + 1) * FRIENDS_PER_REWARD).map((r) => r._id);
    const given = await RewardGrant.countDocuments({ userId: referrerId, kind: "referrer", revokedAt: null });
    const capped = given >= MAX_REWARDS_TOTAL;
    // Claim this step first: a unique (userId, step) index lets only one of two
    // friends counting at the same instant pay it out.
    let claim;
    try {
      claim = await RewardGrant.create({ userId: referrerId, kind: capped ? "capped" : "referrer", step: n, days: capped ? 0 : REFERRER_DAYS, referralIds: ids });
    } catch (err) {
      if (err?.code === 11000) return;               // another run is paying this step
      throw err;
    }
    if (capped) continue;
    try {
      await grantDays(referrerId, REFERRER_DAYS, { kind: "referrer", referralIds: ids, grantId: claim._id });
    } catch (err) {
      await RewardGrant.deleteOne({ _id: claim._id });   // free the step so the next run can retry
      throw err;
    }
  }
}

/** Marks one referral counted and gives both rewards. */
async function count(ref) {
  const won = await Referral.findOneAndUpdate({ _id: ref._id, status: { $in: ["pending", "flagged"] } },
    { $set: { status: "counted", countedAt: new Date(), reason: ref.status === "flagged" ? "approved by founder" : null } }, { new: true });
  if (!won) return null;
  try {
    await grantDays(won.friendId, FRIEND_DAYS, { kind: "friend", referralIds: [won._id] });
  } catch (err) {
    if (err?.code !== 11000) throw err;
  }
  await settleInviter(won.referrerId);
  return won;
}

/**
 * Called after a student finishes a test (or claims a Free Mock). If they
 * were invited and this is their first finished test, the invite counts.
 */
export async function maybeCountReferral(friendId) {
  const ref = await Referral.findOne({ friendId, status: "pending" }).lean();
  if (!ref) return null;
  const [friend, inviter] = await Promise.all([
    User.findById(friendId).select("email isEmailVerified +signupNet +signupDevice").lean(),
    User.findById(ref.referrerId).select("email isActive +signupNet +signupDevice").lean(),
  ]);
  if (!friend?.isEmailVerified) return null;
  // A real attempt, not an empty submit: at least MIN_ANSWERED answered questions.
  const real = await TestAttempt.exists({ userId: friendId, mode: "test", status: "submitted",
    $expr: { $gte: [{ $add: [{ $ifNull: ["$correctCount", 0] }, { $ifNull: ["$wrongCount", 0] }] }, MIN_ANSWERED] } });
  if (!real) return null;                            // stays pending: the next real test can count
  if (!inviter || inviter.isActive === false) {
    await Referral.updateOne({ _id: ref._id, status: "pending" }, { $set: { status: "blocked", reason: "inviter account closed" } });
    return null;
  }
  const bad = await abuseCheck({ ...friend, _id: friendId }, inviter);
  if (bad) {
    await Referral.updateOne({ _id: ref._id, status: "pending" }, { $set: { status: bad.status, reason: bad.reason } });
    return null;
  }
  if (!offerOpen()) {
    await Referral.updateOne({ _id: ref._id, status: "pending" }, { $set: { status: "over_limit", reason: "December offer ended" } });
    return null;
  }
  const already = await Referral.countDocuments({ referrerId: ref.referrerId, status: "counted" });
  if (already >= MAX_COUNTED_TOTAL) {
    await Referral.updateOne({ _id: ref._id, status: "pending" }, { $set: { status: "over_limit", reason: `inviter already has ${MAX_COUNTED_TOTAL} friends` } });
    return null;
  }
  return count(ref);
}

/** Never let a referral problem break finishing a test. */
export function countReferralSoon(friendId) {
  return maybeCountReferral(friendId).catch((e) => console.error("[referral]", e.message));
}

// ── Founder actions ──────────────────────────────────────────────
export async function approveReferral(id) {
  const ref = await Referral.findOne({ _id: id, status: { $in: ["flagged", "over_limit", "blocked"] } }).lean();
  if (!ref) return null;
  if (ref.status !== "flagged") await Referral.updateOne({ _id: ref._id }, { $set: { status: "flagged" } });
  return count({ ...ref, status: "flagged" });
}

export async function revokeReferral(id, reason = "revoked by founder") {
  const ref = await Referral.findOneAndUpdate({ _id: id, status: { $ne: "revoked" } },
    { $set: { status: "revoked", revokedAt: new Date(), reason } }, { new: false }).lean();
  if (!ref) return null;
  if (ref.status === "counted") {
    const friendGrant = await RewardGrant.findOne({ kind: "friend", referralIds: ref._id, revokedAt: null }).lean();
    if (friendGrant) await takeBackGrant(friendGrant);
    // The inviter keeps a 1-month reward only while it is still backed by 3 counted friends.
    const counted = await Referral.countDocuments({ referrerId: ref.referrerId, status: "counted" });
    const steps = await RewardGrant.find({ userId: ref.referrerId, kind: { $in: ["referrer", "capped"] }, revokedAt: null }).sort({ createdAt: -1 }).lean();
    const extra = steps.length - Math.floor(counted / FRIENDS_PER_REWARD);
    for (const s of steps.slice(0, Math.max(0, extra))) {
      if (s.kind === "referrer") await takeBackGrant(s);
      else await RewardGrant.updateOne({ _id: s._id }, { $set: { revokedAt: new Date() }, $unset: { step: "" } });
    }
  }
  return ref;
}

// ── Dashboard card ───────────────────────────────────────────────
export async function referralSummary(userId) {
  const code = await ensureReferralCode(userId);
  const rows = await Referral.find({ referrerId: userId }).sort({ createdAt: -1 }).limit(50).lean();
  const counted = await Referral.countDocuments({ referrerId: userId, status: "counted" });
  const months = await RewardGrant.countDocuments({ userId, kind: "referrer", revokedAt: null });
  const label = { pending: "Joined — needs to finish 1 test (5+ answers)", counted: "Counted", flagged: "Under review", blocked: "Not eligible",
    over_limit: "Not counted (limit or offer ended)", revoked: "Not eligible" };
  return {
    code,
    counted,
    progress: Math.min(counted, FRIENDS_PER_REWARD),
    perReward: FRIENDS_PER_REWARD,
    monthsEarned: months,
    capReached: months >= MAX_REWARDS_TOTAL,
    offerOpen: offerOpen(),
    offerEndsAt: offerEndsAt().toISOString(),
    rules: { minAnswered: MIN_ANSWERED, friendDays: FRIEND_DAYS, referrerDays: REFERRER_DAYS, friendsNeeded: FRIENDS_PER_REWARD },
    history: rows.slice(0, 20).map((r) => ({ name: r.friendFirstName || "Friend", status: r.status, label: label[r.status], at: r.countedAt ?? r.createdAt })),
  };
}
