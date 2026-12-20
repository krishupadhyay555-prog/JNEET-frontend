// One name for the student's plan everywhere: an active exam pass shows as
// "NEET Pass" / "JEE Pass" (it is Pro + deep analysis), never plain "Pro".
const NAMES = { free: "Free", pro: "Pro", elite: "Elite" };

export function passActive({ plan, passUntil, now = Date.now() }) {
  return plan === "pro" && Boolean(passUntil) && new Date(passUntil).getTime() > now;
}

export function planName({ plan, passUntil, passExam }) {
  if (passActive({ plan, passUntil })) return `${passExam ?? "Exam"} Pass`;
  return NAMES[plan] ?? "Free";
}
