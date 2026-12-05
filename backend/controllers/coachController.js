// GET /api/test/:attemptId/coach — AI coach for a submitted test (Elite / passes).
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import { cachedCoach, getCoach } from "../services/analysisCoach.js";
import { isAiConfigured } from "../services/ai/index.js";
import { aiPaused, isOverBudget } from "../services/ai/budget.js";
import { checkMonthlyCap } from "../services/ai/monthlyCap.js";

export const getAttemptCoach = async (req, res, next) => {
  try {
    const attempt = await TestAttempt.findOne({ _id: req.params.attemptId, userId: req.user.id, mode: "test" }).lean();
    if (!attempt || attempt.status !== "submitted") {
      return res.status(404).json({ success: false, error: "Submitted test not found." });
    }
    if (attempt.allIndiaMockId) {
      const mock = await AllIndiaMock.findById(attempt.allIndiaMockId).select("closesAt").lean();
      if (mock && Date.now() <= mock.closesAt.getTime()) {
        return res.status(409).json({ success: false, code: "REVIEW_LOCKED", reviewOpensAt: mock.closesAt, error: "The coach opens when the All-India Mock closes." });
      }
    }
    const lang = req.user.studyLanguage === "hinglish" ? "hinglish" : "english";
    const hit = await cachedCoach(attempt._id, lang);
    if (hit) return res.json({ success: true, source: hit.source, coach: hit.coach });

    let useAi = isAiConfigured() && !aiPaused() && !req.user.aiLocked;
    if (useAi && (await isOverBudget())) useAi = false;
    if (useAi && !(await checkMonthlyCap(req.user)).ok) useAi = false;

    const out = await getCoach(attempt, lang, { userId: req.user.id, plan: req.user.plan, useAi });
    return res.json({ success: true, ...out });
  } catch (err) {
    next(err);
  }
};
