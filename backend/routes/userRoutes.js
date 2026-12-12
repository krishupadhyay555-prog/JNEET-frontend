// ============================================================
//  JNEET+ AI — routes/userRoutes.js  (v2)
//  ADDED: PATCH /date-of-birth, PATCH /preferences.
//  The destructive / credential routes get the same brute-force
//  protection as login (a stolen session could otherwise guess the
//  current password here without limit).
// ============================================================

import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../limiters/authLimiter.js";
import { otpIpLimiter } from "../limiters/otpLimiter.js";
import { heavyLimiter } from "../limiters/generalLimiter.js";
import { exportMyData } from "../controllers/exportController.js";
import {
  updateProfileSchema,
  changePasswordSchema,
  deleteAccountSchema,
  dateOfBirthSchema,
  preferencesSchema,
  examModeSchema,
} from "../schemas/userSchemas.js";
import {
  updateProfile,
  changePassword,
  deleteAccount,
  setDateOfBirth,
  updatePreferences,
  acceptTerms,
  updateExamMode,
  markChatTipSeen,
} from "../controllers/userController.js";

const router = Router();

router.use(protect);

router.get(   "/export",        heavyLimiter, exportMyData); // "Download my data" (DPDP)
router.patch( "/profile",       validate(updateProfileSchema),  updateProfile);
router.patch( "/password",      authLimiter, validate(changePasswordSchema), changePassword);
router.delete("/account",       authLimiter, validate(deleteAccountSchema),  deleteAccount);
router.patch( "/date-of-birth", otpIpLimiter, validate(dateOfBirthSchema),   setDateOfBirth);
router.post(  "/accept-terms",  authLimiter, acceptTerms);
router.patch( "/preferences",   validate(preferencesSchema),    updatePreferences);
router.patch( "/exam-mode",     validate(examModeSchema),       updateExamMode);
router.post(  "/chat-tip/seen", markChatTipSeen);   // welcome tip in chat shown once

export default router;
