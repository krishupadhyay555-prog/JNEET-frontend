// ============================================================
//  JNEET+ AI — routes/referralRoutes.js
//    GET /api/referral/me           your code, link, progress, history (signed in)
//    GET /api/referral/code/:code   is this a friend / creator code? (public, rate-limited)
// ============================================================
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/authMiddleware.js";
import { userLimiter } from "../limiters/generalLimiter.js";
import { lookupCode, referralSummary } from "../services/referrals.js";

const router = Router();

// Code lookups are public: keep guessing slow (20 a minute per network).
const lookupLimiter = rateLimit({
  windowMs: 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false,
  keyGenerator: (req) => `code:${String(req.ip ?? "").replace(/^::ffff:/, "").split(":").slice(0, 4).join(":")}`,
  handler: (req, res) => res.status(429).json({ success: false, error: "Too many code checks. Please wait a minute." }),
});

router.get("/code/:code", lookupLimiter, async (req, res, next) => {
  try {
    const found = await lookupCode(req.params.code);
    res.set("Cache-Control", "no-store");
    if (!found) return res.status(404).json({ success: false, error: "This code isn't valid." });
    return res.json({ success: true, ...found });
  } catch (err) { return next(err); }
});

router.get("/me", protect, userLimiter, async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");
    return res.json({ success: true, ...(await referralSummary(req.user.id)) });
  } catch (err) { return next(err); }
});

export default router;
