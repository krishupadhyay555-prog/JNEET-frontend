// Small banner in the last 7 days of a paid plan (Home + Plans).
// Hidden inside the Play Store app (no payment UI there, ROADMAP §0).
import { Link } from "react-router-dom";
import { CalendarClock } from "lucide-react";
import { isAppShell } from "../../utils/appShell.js";
import { istDate } from "../../utils/razorpay.js";

export function ExtendBanner({ plan, expiresAt, canExtend, link = true }) {
  if (!canExtend || !expiresAt || plan === "free" || isAppShell()) return null;
  const keep = plan === "elite" ? "Elite" : "Pro";
  return (
    <div role="status" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-fg-primary flex gap-2 items-start">
      <CalendarClock size={14} className="shrink-0 mt-0.5 text-tone-warn" />
      <span className="flex-1 min-w-0">
        Your plan ends on <strong>{istDate(expiresAt)}</strong>. Extend your plan to keep {keep}.
        {link && <> <Link to="/plans" className="font-semibold underline whitespace-nowrap">See plans</Link></>}
      </span>
    </div>
  );
}
