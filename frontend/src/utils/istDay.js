// Calendar days in India, whatever the phone's timezone is.
const IST_MS = 330 * 60_000;
const DAY = 86_400_000;
const dayNo = (d) => Math.floor((new Date(d).getTime() + IST_MS) / DAY);

/** Whole IST calendar days between two moments (11 PM yesterday → 9 AM today = 1). */
export const istDaysBetween = (from, to = new Date()) => dayNo(to) - dayNo(from);

/** "Today", "Yesterday", "3 days ago", "2 weeks ago", then the date. */
export function relativeDay(dateStr, now = new Date()) {
  if (!dateStr) return null;
  const n = istDaysBetween(dateStr, now);
  if (n <= 0) return "Today";
  if (n === 1) return "Yesterday";
  if (n < 7) return `${n} days ago`;
  if (n < 30) { const w = Math.floor(n / 7); return w === 1 ? "1 week ago" : `${w} weeks ago`; }
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}
