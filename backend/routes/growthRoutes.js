// GET /api/growth-coach — the student's long-term Growth Coach (dashboard "My coach" card, result pages).
import express from "express";
import { getGrowthCoach } from "../services/growthCoach/index.js";

const router = express.Router();
router.get("/", async (req, res, next) => {
  try {
    return res.json({ success: true, ...(await getGrowthCoach(req.user)) });
  } catch (err) { return next(err); }
});
export default router;
