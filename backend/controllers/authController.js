// ============================================================
//  JNEET+ AI — controllers/authController.js  (v9 — launch hardening)
//
//  WHAT CHANGED vs v8
//   1. HONEST EMAIL: register()/resend no longer swallow mail
//      failures. The response says `emailSent: true|false`, the
//      failure (HTTP status from Brevo, never the key) is logged, and
//      the user can resend immediately instead of waiting for a code
//      that was never sent.
//   2. Re-registering with an email whose signup is still UNVERIFIED
//      resends the code instead of a dead-end "already registered".
//      (The stored password is deliberately NOT overwritten — that
//      would let anyone hijack someone's pending signup.)
//   3. emailNormalized: one account per real mailbox (Gmail dots /
//      "+tag" variants are the same person).
//   4. DOB age gate + Terms/Privacy acceptance record + parental
//      approval request for under-18s (services/consentService.js).
//   5. Passwordless login: POST /login-code and /login-code/verify.
//   6. OTPs are HMAC-hashed (services/otpService.js), 5 attempts,
//      60s resend cooldown. Cooldown responses are now generic 200s
//      (a 429 only existed for real accounts = account enumeration).
//   7. A successful password reset also proves mailbox ownership and
//      marks the email verified.
//   8. Cookie + JWT helpers live in utils/authCookie.js.
//  Unchanged: per-account lockout, timing-attack dummy hash,
//  disposable-email block, passwordChangedAt session invalidation.
// ============================================================

import { previewPlan } from "../services/adminAccess.js";
import { attachCodeAtSignup, onEmailVerified } from "../services/referrals.js";
import bcrypt   from "bcryptjs";
import crypto   from "crypto";
import User     from "../models/User.js";
import { env } from "../config/env.js";
import { getTargetExamOption } from "../config/targetExams.js";
import {
  sendPasswordResetOtp,
  sendVerificationOtp,
  sendLoginOtp,
  isEmailConfigured,
} from "../services/emailService.js";
import {
  issueOtp,
  clearOtp,
  checkOtp,
  cooldownRemainingSec,
  OTP_FIELDS,
} from "../services/otpService.js";
import { requestParentConsent, parentEmailIsSelf } from "../services/consentService.js";
import { isDisposableEmail } from "../utils/disposableEmails.js";
import { normalizeEmail } from "../utils/email.js";
import { parseDob, calcAge, ADULT_AGE } from "../utils/age.js";
import { toStudent } from "../utils/studentPayload.js";
import { setSessionCookie, clearSessionCookie, baseCookieOptions } from "../utils/authCookie.js";
import { TERMS_VERSION, PRIVACY_VERSION } from "../config/legal.js";

const LOGIN_LOCK_THRESHOLD = 5;
const LOGIN_LOCK_DURATION_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_SEC = 60;

// A valid-looking bcrypt hash used ONLY to burn comparable CPU time
// when no real user exists (timing-attack mitigation).
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8jkeu6ldOTQfz5vjP1wtRqZ3.PsQ9K";

function sendAuthResponse(user, statusCode, res, message, extra = {}) {
  setSessionCookie(res, user);
  return res.status(statusCode).json({
    success: true,
    message,
    student: toStudent(user),
    ...extra,
  });
}

// Backfill emailNormalized for legacy accounts the first time they
// authenticate. Fire-and-forget; a duplicate (two legacy accounts that
// normalize to the same mailbox) is simply skipped.
function backfillNormalized(user) {
  if (user.emailNormalized) return;
  User.updateOne(
    { _id: user._id, emailNormalized: { $exists: false } },
    { $set: { emailNormalized: normalizeEmail(user.email) } }
  ).catch((err) => {
    if (err?.code !== 11000) console.warn("[Auth] emailNormalized backfill failed:", err.message);
  });
}

function logMailFailure(context, err) {
  console.error(`[Auth] ${context} email failed`, {
    status: err?.status ?? null,
    retryable: err?.retryable ?? null,
    message: err?.message,
  });
}

// ── Register ─────────────────────────────────────────────────────
// New accounts allowed per day. The network cap is generous because many
// Indian mobile users share one IP (carrier NAT); the device cap is tight.
const SIGNUPS_PER_NET_DAY = Number(process.env.SIGNUPS_PER_NET_DAY) || 30;
const SIGNUPS_PER_DEVICE_DAY = Number(process.env.SIGNUPS_PER_DEVICE_DAY) || 3;
function ipKey(ip = "") {
  if (!ip.includes(":")) return ip || "unknown";
  if (ip.startsWith("::ffff:")) return ip.slice(7);
  return ip.split(":").slice(0, 4).join(":");
}
function signupHash(kind, value) {
  return crypto.createHmac("sha256", env.COOKIE_SECRET).update(`${kind}:${value}`).digest("hex").slice(0, 32);
}

// Signup ticket: random value in an httpOnly cookie, its hash on the user.
const SIGNUP_COOKIE = "jneet_signup";
const ticketHash = (t) => (t ? crypto.createHash("sha256").update(String(t)).digest("hex") : "none");
function issueSignupTicket(res, user) {
  const t = crypto.randomBytes(24).toString("hex");
  user.signupTicketHash = ticketHash(t);
  res.cookie(SIGNUP_COOKIE, t, { ...baseCookieOptions(), maxAge: 24 * 3600 * 1000 });
}

export const register = async (req, res, next) => {
  try {
    const { name, email, password, examMode, dateOfBirth, parentEmail } = req.body;

    if (isDisposableEmail(email)) {
      return res.status(400).json({
        success:     false,
        error:       "Please use a permanent email address — disposable/temporary email providers aren't supported.",
        fieldErrors: [{ field: "email", message: "Disposable email addresses aren't supported." }],
      });
    }

    const dob = parseDob(dateOfBirth);
    const age = calcAge(dateOfBirth);
    const minor = age < ADULT_AGE;

    if (minor) {
      if (!parentEmail) {
        return res.status(400).json({
          success: false,
          error: "A parent or guardian's email is required for students under 18.",
          fieldErrors: [{ field: "parentEmail", message: "A parent or guardian's email is required for students under 18." }],
        });
      }
      if (parentEmailIsSelf(email, parentEmail)) {
        return res.status(400).json({
          success: false,
          error: "The parent/guardian email must be different from your own.",
          fieldErrors: [{ field: "parentEmail", message: "This must be your parent or guardian's email, not yours." }],
        });
      }
    }

    const emailNormalized = normalizeEmail(email);

    const existing = await User.findOne({
      $or: [{ email }, { emailNormalized }],
    }).select("+emailOtpExpiresAt");

    if (existing) {
      // Signup started earlier but never verified. SECURITY: never keep the
      // earlier password / date of birth — whoever started it may not own the
      // email. A code sent < 60 s ago is left alone (no email bombing);
      // otherwise the unverified, never-used account is replaced by this one.
      if (existing.isActive && !existing.isEmailVerified) {
        const wait = cooldownRemainingSec(existing.emailOtpExpiresAt);
        if (wait > 0) {
          return res.status(200).json({
            success: true, requiresVerification: true, email: existing.email, emailSent: true, resendAfter: wait,
            message: "A code was just sent to this email. Enter it on the device where you signed up, or try again in a minute.",
          });
        }
        await User.deleteOne({ _id: existing._id, isEmailVerified: false });
      } else {
      return res.status(409).json({
        success:     false,
        error:       "This email is already registered. Please log in instead.",
        fieldErrors: [{ field: "email", message: "This email is already registered." }],
      });
      }
    }

    // Anti-farming: cap new accounts per network and per device per day.
    const signupNet = signupHash("net", ipKey(req.ip));
    const signupDevice = req.body.deviceId ? signupHash("dev", req.body.deviceId) : null;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [fromNet, fromDevice] = await Promise.all([
      User.countDocuments({ signupNet, createdAt: { $gt: since } }),
      signupDevice ? User.countDocuments({ signupDevice, createdAt: { $gt: since } }) : 0,
    ]);
    if (fromDevice >= SIGNUPS_PER_DEVICE_DAY || fromNet >= SIGNUPS_PER_NET_DAY) {
      return res.status(429).json({
        success: false,
        code: "TOO_MANY_ACCOUNTS",
        error: "Too many new accounts were created from this device or network today. If you already have an account, please log in — or try again tomorrow.",
      });
    }

    const newUser = await User.create({
      signupNet,
      signupDevice,
      signupSource: req.body.source ?? null,
      name,
      email,
      emailNormalized,
      password,
      examMode,
      dateOfBirth: dob,
      isEmailVerified: false,
      consent: {
        termsVersion:   TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
        acceptedAt:     new Date(),
        acceptedIp:     req.ip ?? null,
        ageGroup:       minor ? "minor" : "adult",
        parentEmail:    minor ? parentEmail : null,
        parentStatus:   minor ? "pending" : "not_required",
      },
    });

    // Friend invite / creator code from a /r/CODE link (never blocks sign-up).
    if (req.body.source?.ref) await attachCodeAtSignup(newUser, req.body.source.ref).catch((e) => console.error("[referral] attach:", e.message));

    const otp = await issueOtp(newUser, "verify", OTP_FIELDS.verify);
    issueSignupTicket(res, newUser);
    await newUser.save({ validateBeforeSave: false });

    let emailSent = true;
    try {
      await sendVerificationOtp(newUser.email, otp, newUser.name);
    } catch (mailErr) {
      emailSent = false;
      logMailFailure("Verification (register)", mailErr);
      clearOtp(newUser, OTP_FIELDS.verify);
      await newUser.save({ validateBeforeSave: false });
    }

    console.log(`[Auth] Registered (pending verification): ${newUser._id} (${newUser.examMode}${minor ? ", minor" : ""})`);

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      email: newUser.email,
      emailSent,
      resendAfter: emailSent ? RESEND_COOLDOWN_SEC : 0,
      message: emailSent
        ? "Account created! Check your email for a verification code."
        : "Account created, but we couldn't send the verification email. Tap 'Resend code'.",
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success:     false,
        error:       "This email is already registered.",
        fieldErrors: [{ field: "email", message: "This email is already registered." }],
      });
    }
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, error: messages.join(". ") });
    }
    next(err);
  }
};

// ── Login (email + password) ─────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select(
      "+password +failedLoginAttempts +accountLockedUntil +emailNormalized"
    );

    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      return res.status(401).json({ success: false, error: "Invalid email or password." });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error:   "Your account has been deactivated. Please contact support.",
      });
    }

    if (user.accountLockedUntil && user.accountLockedUntil.getTime() > Date.now()) {
      const minutesLeft = Math.ceil((user.accountLockedUntil.getTime() - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        error:   `Too many failed attempts. This account is temporarily locked. Try again in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}.`,
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      if (user.failedLoginAttempts >= LOGIN_LOCK_THRESHOLD) {
        user.accountLockedUntil = new Date(Date.now() + LOGIN_LOCK_DURATION_MS);
        user.failedLoginAttempts = 0;
        await user.save({ validateBeforeSave: false });
        return res.status(423).json({
          success: false,
          error:   "Too many failed attempts. This account is temporarily locked for 15 minutes.",
        });
      }

      await user.save({ validateBeforeSave: false });
      return res.status(401).json({ success: false, error: "Invalid email or password." });
    }

    if (user.failedLoginAttempts > 0 || user.accountLockedUntil) {
      user.failedLoginAttempts = 0;
      user.accountLockedUntil = null;
    }

    if (!user.isEmailVerified) {
      await user.save({ validateBeforeSave: false });
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        error: "Please verify your email before logging in.",
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    backfillNormalized(user);

    sendAuthResponse(user, 200, res, `Welcome back, ${user.name}!`);

  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  clearSessionCookie(res);
  return res.status(200).json({ success: true, message: "Logged out successfully." });
};

// "Log out of all devices": every old session token stops working at
// once (tokenVersion bump), including this one.
export const logoutAll = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
    clearSessionCookie(res);
    return res.status(200).json({ success: true, message: "Logged out of all devices." });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();

    if (!user || !user.isActive) {
      return res.status(404).json({ success: false, error: "User account not found or deactivated." });
    }

    if (req.user.preview) {
      const p = previewPlan(req.user.preview);
      const student = toStudent({ ...user, plan: p.plan, planExpiresAt: p.planExpiresAt, planPassUntil: p.planPassUntil, planExam: p.plan === "free" ? null : user.examMode });
      return res.status(200).json({ success: true, student: { ...student, preview: req.user.preview, previewEndsAt: req.user.previewEndsAt } });
    }
    return res.status(200).json({ success: true, student: toStudent(user) });

  } catch (err) {
    next(err);
  }
};

export const updateTargetExam = async (req, res, next) => {
  try {
    const option = req.body.targetExam
      ? getTargetExamOption(req.body.targetExam, req.user.examMode)
      : null;

    if (req.body.targetExam && !option) {
      return res.status(400).json({ success: false, error: "Please select a valid target exam." });
    }

    const update = {
      targetExam: option?.key ?? null,
      targetExamPromptDismissed: !!req.body.targetExamPromptDismissed,
    };

    if (option) update.targetExamPromptDismissed = true;

    await User.updateOne({ _id: req.user.id }, { $set: update }, { runValidators: true });
    const user = await User.findById(req.user.id).lean();

    if (!user || !user.isActive) {
      return res.status(404).json({ success: false, error: "User account not found or deactivated." });
    }

    return res.status(200).json({ success: true, student: toStudent(user) });

  } catch (err) {
    next(err);
  }
};

// ── Forgot Password flow ─────────────────────────────────────────
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!isEmailConfigured()) {
      console.error("[Auth] forgot-password requested but email service is not configured");
      return res.status(503).json({
        success: false,
        error: "Email service is temporarily unavailable. Please try again later.",
      });
    }

    const user = await User.findOne({ email }).select("+resetOtpExpiresAt");

    const genericResponse = {
      success: true,
      resendAfter: RESEND_COOLDOWN_SEC,
      message: "If an account exists with this email, a reset code has been sent.",
    };

    if (!user || !user.isActive) return res.status(200).json(genericResponse);

    if (cooldownRemainingSec(user.resetOtpExpiresAt) > 0) {
      return res.status(200).json(genericResponse); // a code was just sent
    }

    const otp = await issueOtp(user, "reset", OTP_FIELDS.reset);

    try {
      await sendPasswordResetOtp(user.email, otp, user.name);
    } catch (mailErr) {
      clearOtp(user, OTP_FIELDS.reset);
      await user.save({ validateBeforeSave: false });
      logMailFailure("Password reset", mailErr);
      return res.status(502).json({
        success: false,
        error:   "Could not send the reset email right now. Please try again in a few minutes.",
      });
    }

    return res.status(200).json(genericResponse);

  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpAttempts +password"
    );

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        error:   "Invalid or expired reset code. Please request a new one.",
      });
    }

    const check = await checkOtp(user, "reset", otp);
    if (!check.ok) {
      if (check.clear) await user.save({ validateBeforeSave: false });
      return res.status(check.status).json({ success: false, error: check.error });
    }

    if (await bcrypt.compare(newPassword, user.password)) {
      return res.status(400).json({
        success: false,
        error:   "That's your current password. Please choose a different one.",
      });
    }

    user.password = newPassword;
    clearOtp(user, OTP_FIELDS.reset);
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.failedLoginAttempts = 0;
    user.accountLockedUntil = null;
    // Receiving the code proves the mailbox is theirs.
    user.isEmailVerified = true;

    await user.save();

    console.log(`[Auth] Password reset successful: ${user._id}`);
    sendAuthResponse(user, 200, res, "Password reset successful. You're now logged in.");

  } catch (err) {
    next(err);
  }
};

// ── Signup email verification ────────────────────────────────────
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email }).select(
      "+emailOtpHash +emailOtpExpiresAt +emailOtpAttempts +consent.parentTokenHash +signupTicketHash"
    );

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        error:   "Invalid or expired verification code. Please request a new one.",
      });
    }

    // SECURITY: an already-verified account must NEVER be logged in from
    // here — that would let anyone sign in to any verified account by
    // sending its email with a random 6-digit code. Ask them to log in.
    if (user.isEmailVerified) {
      return res.status(409).json({
        success: false,
        alreadyVerified: true,
        error: "This email is already verified. Please log in.",
      });
    }

    // The code only works in the browser that asked for it (signup ticket),
    // so someone who started a signup with another person's email can never
    // end up holding that account.
    if (user.signupTicketHash && user.signupTicketHash !== ticketHash(req.cookies?.[SIGNUP_COOKIE])) {
      return res.status(400).json({
        success: false, code: "OTHER_DEVICE",
        error: "Please enter the code on the device where you signed up — or sign up again here.",
      });
    }

    const check = await checkOtp(user, "verify", otp);
    if (!check.ok) {
      if (check.clear) await user.save({ validateBeforeSave: false });
      return res.status(check.status).json({ success: false, error: check.error });
    }
    user.signupTicketHash = null;
    res.clearCookie(SIGNUP_COOKIE, baseCookieOptions());

    user.isEmailVerified = true;
    clearOtp(user, OTP_FIELDS.verify);
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Under-18: now that the student's mailbox is verified, ask the
    // parent for approval (so fake signups never spam a parent).
    let parentRequestSent = null;
    if (user.consent?.ageGroup === "minor" && user.consent.parentStatus === "pending") {
      const result = await requestParentConsent(user);
      parentRequestSent = result.sent;
    }

    await onEmailVerified(user).catch((e) => console.error("[referral] verify:", e.message));

    console.log(`[Auth] Email verified: ${user._id}`);
    sendAuthResponse(user, 200, res, "Email verified! Welcome to JNEET+ AI.", { parentRequestSent });

  } catch (err) {
    next(err);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!isEmailConfigured()) {
      console.error("[Auth] resend-verification requested but email service is not configured");
      return res.status(503).json({
        success: false,
        error: "Email service is temporarily unavailable. Please try again later.",
      });
    }

    const user = await User.findOne({ email }).select("+emailOtpExpiresAt");

    const genericResponse = {
      success: true,
      resendAfter: RESEND_COOLDOWN_SEC,
      message: "If an unverified account exists with this email, a new code has been sent.",
    };

    if (!user || !user.isActive || user.isEmailVerified) {
      return res.status(200).json(genericResponse);
    }

    const wait = cooldownRemainingSec(user.emailOtpExpiresAt);
    if (wait > 0) {
      return res.status(200).json({ ...genericResponse, resendAfter: wait });
    }

    const otp = await issueOtp(user, "verify", OTP_FIELDS.verify);

    try {
      await sendVerificationOtp(user.email, otp, user.name);
    } catch (mailErr) {
      clearOtp(user, OTP_FIELDS.verify);
      await user.save({ validateBeforeSave: false });
      logMailFailure("Verification (resend)", mailErr);
      return res.status(502).json({
        success: false,
        error:   "Could not send the verification email right now. Please try again in a few minutes.",
      });
    }

    return res.status(200).json(genericResponse);

  } catch (err) {
    next(err);
  }
};

// ── Passwordless login: "email me a code" ────────────────────────
export const requestLoginCode = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!isEmailConfigured()) {
      console.error("[Auth] login-code requested but email service is not configured");
      return res.status(503).json({
        success: false,
        error: "Email service is temporarily unavailable. Please use your password instead.",
      });
    }

    const user = await User.findOne({ email }).select("+loginOtpExpiresAt");

    const genericResponse = {
      success: true,
      resendAfter: RESEND_COOLDOWN_SEC,
      message: "If an account exists with this email, a login code has been sent.",
    };

    if (!user || !user.isActive || !user.isEmailVerified) {
      return res.status(200).json(genericResponse);
    }

    if (cooldownRemainingSec(user.loginOtpExpiresAt) > 0) {
      return res.status(200).json(genericResponse);
    }

    const otp = await issueOtp(user, "login", OTP_FIELDS.login);

    try {
      await sendLoginOtp(user.email, otp, user.name);
    } catch (mailErr) {
      clearOtp(user, OTP_FIELDS.login);
      await user.save({ validateBeforeSave: false });
      logMailFailure("Login code", mailErr);
      return res.status(502).json({
        success: false,
        error:   "Could not send the login code right now. Please try again in a few minutes.",
      });
    }

    return res.status(200).json(genericResponse);

  } catch (err) {
    next(err);
  }
};

export const verifyLoginCode = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email }).select(
      "+loginOtpHash +loginOtpExpiresAt +loginOtpAttempts +emailNormalized"
    );

    if (!user || !user.isActive || !user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        error:   "Invalid or expired code. Please request a new one.",
      });
    }

    const check = await checkOtp(user, "login", otp);
    if (!check.ok) {
      if (check.clear) await user.save({ validateBeforeSave: false });
      return res.status(check.status).json({ success: false, error: check.error });
    }

    clearOtp(user, OTP_FIELDS.login);
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    backfillNormalized(user);

    sendAuthResponse(user, 200, res, `Welcome back, ${user.name}!`);

  } catch (err) {
    next(err);
  }
};
