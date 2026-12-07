// ============================================================
//  JNEET+ AI — utils/codes.js
//  Short invite codes: first name letters + 2 random characters
//  (KRISH7Q). Uppercase, no look-alike characters (0/O, 1/I/L).
//  Referral codes and creator (affiliate) codes share one space.
// ============================================================
import crypto from "crypto";

const SAFE = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_RE = /^[A-Z0-9]{4,16}$/;

/** "  krish7q " → "KRISH7Q"; anything else → null. */
export function normalizeCode(raw) {
  const c = String(raw ?? "").trim().toUpperCase();
  return CODE_RE.test(c) ? c : null;
}

function randomPart(n) {
  const bytes = crypto.randomBytes(n);
  return [...bytes].map((b) => SAFE[b % SAFE.length]).join("");
}

/** Candidate referral code from a name, e.g. "Krish Upadhyay" → "KRISH" + "7Q". */
export function makeReferralCode(name, extra = 2) {
  const letters = String(name ?? "").normalize("NFKD").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5);
  const base = letters.length >= 2 ? letters : "JN";
  return `${base}${randomPart(extra)}`;
}

/** First name only, for anything another student may see. */
export function firstName(name) {
  const f = String(name ?? "").trim().split(/\s+/)[0] ?? "";
  return f.slice(0, 20);
}
