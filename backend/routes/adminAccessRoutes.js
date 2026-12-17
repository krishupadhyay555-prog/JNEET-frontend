// Mounted inside authRoutes at /api/auth/admin-access. Admins only (404 otherwise).
import { Router } from "express";
import { z } from "zod";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/admin.js";
import { validate } from "../middleware/validate.js";
import { otpIpLimiter } from "../limiters/otpLimiter.js";
import { status, sendCode, verify, setPreview, endSession } from "../controllers/adminAccessController.js";

const verifySchema = z.object({ otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code."), password: z.string().min(1).max(200) });
const previewSchema = z.object({ as: z.enum(["free", "pro", "elite", "pass", "off"]) });

const router = Router();
router.use(protect, requireAdmin);
router.get("/", status);
router.post("/code", otpIpLimiter, sendCode);
router.post("/verify", validate(verifySchema), verify);
router.post("/preview", validate(previewSchema), setPreview);
router.post("/end", endSession);
export default router;
