// ============================================================
//  JNEET+ AI — services/adminAccess.js
//  Admin preview access: a logged-in admin (ADMIN_EMAILS) asks for an
//  email code, then enters it + the separate admin password
//  (ADMIN_PASSWORD_HASH). 5 wrong tries → locked 30 min. Success → a
//  30-minute `jneet_admin` cookie. While it is valid the admin can preview
//  Free / Pro / Elite / Pass — only in req.user for their own requests:
//  no payment, no plan change in the database, never for anyone else.
// ============================================================
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import AdminAccess from "../models/AdminAccess.js";
import AdminAudit from "../models/AdminAudit.js";
import { env } from "../config/env.js";
import { isAdminEmail } from "../middleware/admin.js";
import { baseCookieOptions } from "../utils/authCookie.js";
import { generateOtp, hashOtp, verifyOtp, OTP_VALIDITY_MS, cooldownRemainingSec } from "./otpService.js";

export const ADMIN_COOKIE = "jneet_admin";
export const SESSION_MS = 30 * 60 * 1000;
export const MAX_FAILS = 5;
export const LOCK_MS = 30 * 60 * 1000;
export const PREVIEWS = ["free", "pro", "elite", "pass"];
const PURPOSE = "admin-access";
const AUD = "jneet-admin";

export const passwordHashReady = () => /^\$2[aby]\$\d{2}\$.{53}$/.test(env.ADMIN_PASSWORD_HASH ?? "");

export async function audit(adminId, path, status, target = null) {
  await AdminAudit.create({ adminId, method: "POST", path, status, target }).catch(() => {});
}

export const lockedFor = (row, now = Date.now()) => (row?.lockedUntil && row.lockedUntil.getTime() > now ? row.lockedUntil : null);

/** Valid elevated session for THIS admin (cookie + same session version), else null. */
export async function readElevation(req, user) {
  const raw = req.cookies?.[ADMIN_COOKIE];
  if (!raw || !user || !isAdminEmail(user.email)) return null;
  let d;
  try { d = jwt.verify(String(raw), env.JWT_SECRET, { audience: AUD }); } catch { return null; }
  if (String(d.id) !== String(user._id ?? user.id)) return null;
  const row = await AdminAccess.findOne({ userId: d.id }).lean();
  if (!row || row.sessionVersion !== d.sv || lockedFor(row)) return null;
  return { row, expiresAt: new Date(d.exp * 1000) };
}

export function setAdminCookie(res, userId, sv) {
  const token = jwt.sign({ id: String(userId), sv }, env.JWT_SECRET, { audience: AUD, expiresIn: Math.floor(SESSION_MS / 1000) });
  res.cookie(ADMIN_COOKIE, token, { ...baseCookieOptions(), maxAge: SESSION_MS });
}
export const clearAdminCookie = (res) => res.clearCookie(ADMIN_COOKIE, baseCookieOptions());

export async function issueCode(userId, now = new Date()) {
  const row = await AdminAccess.findOneAndUpdate({ userId }, { $setOnInsert: { userId } }, { upsert: true, new: true });
  if (lockedFor(row, now.getTime())) return { locked: row.lockedUntil };
  const wait = cooldownRemainingSec(row.otpExpiresAt, now.getTime());
  if (wait > 0) return { wait };
  const otp = generateOtp();
  row.otpHash = hashOtp(PURPOSE, userId, otp);
  row.otpExpiresAt = new Date(now.getTime() + OTP_VALIDITY_MS);
  await row.save();
  return { otp };
}

/** { ok, row } | { locked } | { wrong, left } */
export async function checkCodeAndPassword(userId, otp, password, now = new Date()) {
  const row = await AdminAccess.findOne({ userId });
  if (!row) return { wrong: true, left: MAX_FAILS };
  if (lockedFor(row, now.getTime())) return { locked: row.lockedUntil };
  const codeOk = Boolean(row.otpHash && row.otpExpiresAt && row.otpExpiresAt > now) && await verifyOtp(PURPOSE, userId, String(otp ?? ""), row.otpHash);
  // Always run bcrypt so a wrong code and a wrong password take the same time.
  const passOk = await bcrypt.compare(String(password ?? ""), env.ADMIN_PASSWORD_HASH);
  if (codeOk && passOk) {
    const done = await AdminAccess.findOneAndUpdate({ _id: row._id, sessionVersion: row.sessionVersion },
      { $set: { otpHash: null, otpExpiresAt: null, fails: 0, preview: null }, $inc: { sessionVersion: 1 } }, { new: true });
    return done ? { ok: true, row: done } : { wrong: true, left: MAX_FAILS };
  }
  const upd = await AdminAccess.findOneAndUpdate({ _id: row._id }, { $inc: { fails: 1 } }, { new: true });
  if (upd.fails >= MAX_FAILS) {
    await AdminAccess.updateOne({ _id: row._id }, { $set: { lockedUntil: new Date(now.getTime() + LOCK_MS), fails: 0, otpHash: null, otpExpiresAt: null, preview: null }, $inc: { sessionVersion: 1 } });
    return { locked: new Date(now.getTime() + LOCK_MS), justLocked: true };
  }
  return { wrong: true, left: MAX_FAILS - upd.fails };
}

/** Plan fields the admin sees while previewing (never stored on the user). */
export function previewPlan(preview, now = new Date()) {
  const until = new Date(now.getTime() + SESSION_MS);
  if (preview === "free") return { plan: "free", planPass: false, planExpiresAt: null, planPassUntil: null };
  if (preview === "pass") return { plan: "pro", planPass: true, planExpiresAt: until, planPassUntil: until };
  return { plan: preview, planPass: false, planExpiresAt: until, planPassUntil: null };
}
