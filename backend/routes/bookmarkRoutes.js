import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { addBookmark, listBookmarks, bookmarkedInAttempt, removeBookmark, restoreBookmark, checkBookmark } from "../controllers/bookmarkController.js";

const id = z.string().regex(/^[a-f0-9]{24}$/);
const addSchema = z.object({ attemptId: id, questionId: id });
const checkSchema = z.object({
  selectedIndex: z.number().int().min(0).max(3).nullable().optional().default(null),
  textAnswer: z.string().max(200).nullable().optional().default(null),
});

const router = Router();
router.get("/", listBookmarks);
router.get("/attempt/:attemptId", bookmarkedInAttempt);
router.post("/", validate(addSchema), addBookmark);
router.delete("/:id", removeBookmark);
router.post("/:id/restore", restoreBookmark);      // Undo
router.post("/:id/check", validate(checkSchema), checkBookmark);
export default router;
