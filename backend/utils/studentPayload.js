// ============================================================
//  JNEET+ AI — utils/studentPayload.js
//  The ONE shape of "student" every endpoint returns. Previously the
//  same object literal was copy-pasted in five places and one copy
//  returned a field (wmsData) that no longer exists.
// ============================================================

import { chatTipDue } from "../config/tips.js";
import { effectiveStudyLanguage } from "../utils/studyLanguage.js";
import { env } from "../config/env.js";
import { getTargetExamOption } from "../config/targetExams.js";
import { effectivePlan } from "./plan.js";
import { isAdminEmail } from "../middleware/admin.js";
import { TERMS_VERSION, PRIVACY_VERSION } from "../config/legal.js";
import { isMinor } from "./age.js";

// "minor" is stored at sign-up; a student who has since turned 18 counts
// as an adult from their birthday on (no parent approval needed any more).
export function ageGroupNow(user, now = new Date()) {
  const g = user?.consent?.ageGroup ?? null;
  if (g === "minor" && user?.dateOfBirth && isMinor(user.dateOfBirth, now) === false) return "adult";
  return g;
}

// True when the AI mentor must stay locked for this user: an under-18
// whose parent hasn't approved yet (or has withdrawn approval).
export function isAiLocked(user) {
  if (!env.REQUIRE_PARENT_CONSENT_FOR_AI) return false;
  // No date of birth yet (very old accounts): AI stays locked until the
  // student gives it in the date-of-birth step (age decides consent).
  if (!user?.dateOfBirth) return true;
  const c = user?.consent;
  if (!c || ageGroupNow(user) !== "minor") return false;
  return c.parentStatus !== "granted";
}

export function toStudent(user) {
  const c = user.consent ?? {};
  // A target that no longer exists (e.g. a removed JEE Advanced date) is
  // reported as "not chosen", so the app asks the student to pick again.
  const targetValid = !!(user.targetExam && getTargetExamOption(user.targetExam, user.examMode));
  return {
    _id:        user._id,
    name:       user.name,
    email:      user.email,
    examMode:   user.examMode,
    targetExam: targetValid ? user.targetExam : null,
    targetExamPromptDismissed: targetValid || (!user.targetExam && !!user.targetExamPromptDismissed),
    plan:       effectivePlan(user),
    planExpiresAt: effectivePlan(user) === "free" ? null : (user.planExpiresAt ?? null),
    planExam:   effectivePlan(user) === "free" ? null : (user.planExam ?? null),
    planPass:   effectivePlan(user) !== "free" && Boolean(user.planPassUntil && new Date(user.planPassUntil) > new Date()),
    persona:    user.persona ?? "mentor",
    studyLanguage: effectiveStudyLanguage(user.studyLanguage),
    aiMemory: user.aiMemory !== false,
    chatTip: chatTipDue(user),
    ...(isAdminEmail(user.email) ? { isAdmin: true } : {}),
    hasDateOfBirth: !!user.dateOfBirth,
    consent: {
      ageGroup:     ageGroupNow(user),
      parentStatus: c.parentStatus ?? "not_required",
      parentEmailMasked: c.parentEmail ? maskParent(c.parentEmail) : null,
    },
    aiLocked:   isAiLocked(user),
    // Terms / Privacy changed since this student last accepted → the app
    // asks them to accept the new version once (students without a date of
    // birth accept it in the date-of-birth step instead).
    termsUpdate: !!user.dateOfBirth && (c.termsVersion !== TERMS_VERSION || c.privacyVersion !== PRIVACY_VERSION),
    lastLogin:  user.lastLogin,
    createdAt:  user.createdAt,
  };
}

function maskParent(email) {
  const [local, domain] = String(email).split("@");
  if (!domain) return null;
  return `${local.slice(0, 2)}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}
