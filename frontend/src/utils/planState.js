// ============================================================
//  JNEET+ AI — utils/planState.js
//  Plan name + "extend" window from the logged-in user, the same rule
//  the server uses (billing.js planView): a plan can be extended only
//  in its last 7 days. On an exam pass the plan is called "NEET Pass" /
//  "JEE Pass", not "Pro".
// ============================================================

export const EXTEND_WINDOW_DAYS = 7;
const DAY = 86400000;
const IST = 330 * 60000;
// The window opens at 00:00 IST of the day shown ("extend from 3 Jan"), same as the server.
const istDayStart = (t) => Math.floor((t + IST) / DAY) * DAY - IST;

export function planFromUser(user, now = Date.now()) {
  const plan = user?.plan ?? "free";
  if (plan === "free") return { plan, planName: "Free", onPass: false, expiresAt: null, extendFrom: null, canExtend: false };
  const onPass = plan === "pro" && Boolean(user.planPass);
  const planName = onPass ? `${user.planExam ?? "Exam"} Pass` : plan === "elite" ? "Elite" : "Pro";
  const expiresAt = user.planExpiresAt ?? null;
  const extendFrom = expiresAt ? new Date(istDayStart(new Date(expiresAt).getTime() - EXTEND_WINDOW_DAYS * DAY)) : null;
  return { plan, planName, onPass, expiresAt, extendFrom, canExtend: Boolean(extendFrom) && now >= extendFrom.getTime() };
}
