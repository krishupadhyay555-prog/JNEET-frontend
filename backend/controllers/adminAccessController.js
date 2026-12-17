// ============================================================
//  JNEET+ AI — controllers/adminAccessController.js
//  /api/auth/admin-access/*  (admins only — everyone else gets 404)
// ============================================================
import { sendAdminAccessOtp, sendAdminAlert } from "../services/emailService.js";
import {
  issueCode, checkCodeAndPassword, readElevation, setAdminCookie, clearAdminCookie, audit, passwordHashReady,
  lockedFor, PREVIEWS, SESSION_MS, MAX_FAILS,
} from "../services/adminAccess.js";
import AdminAccess from "../models/AdminAccess.js";

const P = "/api/auth/admin-access";
const lockedMsg = (until) => `Too many wrong tries. Admin access is locked until ${until.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })} IST.`;

export const status = async (req, res, next) => {
  try {
    const el = await readElevation(req, { _id: req.user.id, email: req.user.email });
    const row = el?.row ?? await AdminAccess.findOne({ userId: req.user.id }).lean();
    res.set("Cache-Control", "no-store");
    return res.json({ success: true, ready: passwordHashReady(), elevated: Boolean(el), expiresAt: el?.expiresAt ?? null,
      preview: el ? (el.row.preview ?? null) : null, lockedUntil: lockedFor(row) ?? null, sessionMinutes: SESSION_MS / 60000 });
  } catch (err) { return next(err); }
};

export const sendCode = async (req, res, next) => {
  try {
    if (!passwordHashReady()) return res.status(503).json({ success: false, code: "NOT_SET_UP", error: "Admin password is not set up yet (ADMIN_PASSWORD_HASH on Render)." });
    const r = await issueCode(req.user.id);
    if (r.locked) return res.status(423).json({ success: false, code: "LOCKED", lockedUntil: r.locked, error: lockedMsg(r.locked) });
    if (r.wait) return res.status(429).json({ success: false, resendAfter: r.wait, error: `Please wait ${r.wait} s before asking for a new code.` });
    try {
      await sendAdminAccessOtp(req.user.email, r.otp);
    } catch (e) {
      // Not delivered: drop the code so a new one can be asked for at once.
      await AdminAccess.updateOne({ userId: req.user.id }, { $set: { otpHash: null, otpExpiresAt: null } });
      console.error("[admin-access] code email failed:", e.message);
      return res.status(502).json({ success: false, error: "Couldn't send the code email. Please try again in a minute." });
    }
    await audit(req.user.id, `${P}/code`, 200);
    return res.json({ success: true, message: "Code sent to your admin email." });
  } catch (err) { return next(err); }
};

export const verify = async (req, res, next) => {
  try {
    if (!passwordHashReady()) return res.status(503).json({ success: false, code: "NOT_SET_UP", error: "Admin password is not set up yet (ADMIN_PASSWORD_HASH on Render)." });
    const r = await checkCodeAndPassword(req.user.id, req.body.otp, req.body.password);
    if (r.locked) {
      await audit(req.user.id, `${P}/verify`, 423, "locked");
      if (r.justLocked) {
        sendAdminAlert("Admin access locked after 5 wrong tries", [`Account: ${req.user.email}`, "If this wasn't you, change your account password and the admin password now."], { area: "security" }).catch(() => {});
      }
      return res.status(423).json({ success: false, code: "LOCKED", lockedUntil: r.locked, error: lockedMsg(r.locked) });
    }
    if (!r.ok) {
      await audit(req.user.id, `${P}/verify`, 401);
      return res.status(401).json({ success: false, attemptsLeft: r.left, error: `The code or the admin password is wrong. ${r.left} ${r.left === 1 ? "try" : "tries"} left.` });
    }
    setAdminCookie(res, req.user.id, r.row.sessionVersion);
    await audit(req.user.id, `${P}/verify`, 200);
    return res.json({ success: true, expiresAt: new Date(Date.now() + SESSION_MS), maxFails: MAX_FAILS });
  } catch (err) { return next(err); }
};

export const setPreview = async (req, res, next) => {
  try {
    const el = await readElevation(req, { _id: req.user.id, email: req.user.email });
    if (!el) return res.status(401).json({ success: false, code: "ADMIN_STEP", error: "Admin session ended. Verify again (code + admin password)." });
    const preview = PREVIEWS.includes(req.body.as) ? req.body.as : null;
    await AdminAccess.updateOne({ _id: el.row._id, sessionVersion: el.row.sessionVersion }, { $set: { preview } });
    await audit(req.user.id, `${P}/preview`, 200, preview ?? "off");
    return res.json({ success: true, preview, expiresAt: el.expiresAt });
  } catch (err) { return next(err); }
};

export const endSession = async (req, res, next) => {
  try {
    await AdminAccess.updateOne({ userId: req.user.id }, { $set: { preview: null }, $inc: { sessionVersion: 1 } });
    clearAdminCookie(res);
    await audit(req.user.id, `${P}/end`, 200);
    return res.json({ success: true });
  } catch (err) { return next(err); }
};
