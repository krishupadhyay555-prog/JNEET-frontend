import { speak, ttsConfigured, estimateTtsInr } from "../services/ai/tts.js";
import { isOverBudget } from "../services/ai/budget.js";
import { checkMonthlyCap, reserveSpend, releaseSpend } from "../services/ai/monthlyCap.js";

const CAP_MSG = "You've reached this month's fair-use limit for AI. It resets on the 1st.";
const BUSY = (res, msg = "Voice is busy right now. Please try again in a minute.") =>
  res.status(503).json({ success: false, code: "AI_BUSY", error: msg });

// POST /api/ai/tts { text } → audio/mpeg (Elite; route is tier-gated)
export const tts = async (req, res, next) => {
  let held = 0;
  try {
    // Same consent lock as chat: an under-18 student whose parent hasn't
    // approved (or withdrew approval) can't use any AI, voice included.
    if (req.user.aiLocked) {
      return res.status(403).json({ success: false, code: "AI_LOCKED", error: "AI features are locked until your parent approves." });
    }
    if (!ttsConfigured() || await isOverBudget()) return BUSY(res, "Voice is busy right now. Please try again later.");
    const cap = await checkMonthlyCap(req.user);
    if (!cap.ok) return res.status(429).json({ success: false, code: "MONTHLY_CAP", error: CAP_MSG });

    const est = estimateTtsInr(req.body.text);
    if (reserveSpend(req.user, est)) held = est;      // else only audio we already have can play
    const out = await speak(req.body.text, { userId: req.user.id, plan: req.user.plan, remainingInr: held ? held + 0.01 : 0 });
    if (!out || out.cached) releaseSpend(req.user, held);
    if (!out) return res.status(400).json({ success: false, error: "Nothing to read." });
    res.set({ "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400", "X-TTS-Cached": out.cached ? "1" : "0" });
    return res.send(out.audio);
  } catch (err) {
    if (held) releaseSpend(req.user, held);
    if (err?.name === "TtsOverCap") return res.status(429).json({ success: false, code: "MONTHLY_CAP", error: CAP_MSG });
    if (err?.name === "TtsUnsupportedLanguage") return res.status(422).json({ success: false, code: "VOICE_LANG", error: "Voice isn't available for this language yet." });
    if (err?.name === "TtsTooLarge") return res.status(413).json({ success: false, code: "TOO_LONG", error: "This answer is too long to read aloud. Try a shorter answer." });
    if (err?.name === "AiProviderError" || err?.name === "TimeoutError") return BUSY(res);
    next(err);
  }
};
