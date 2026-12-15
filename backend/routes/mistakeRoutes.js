import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { requireTier } from "../middleware/requireTier.js";
import { mistakeAnswerSchema } from "../schemas/mistakeSchemas.js";
import { summary, list, chapters, answer, master, unmaster } from "../controllers/mistakeController.js";

const router = Router();
router.get("/summary", summary);
router.get("/", requireTier("pro"), list);
router.get("/chapters", requireTier("pro"), chapters);
router.post("/:id/answer", requireTier("pro"), validate(mistakeAnswerSchema), answer);
router.post("/:id/master", requireTier("pro"), master);
router.post("/:id/unmaster", requireTier("pro"), unmaster);   // undo "fixed"
export default router;
