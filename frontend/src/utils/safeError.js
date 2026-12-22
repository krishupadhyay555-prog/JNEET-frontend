// The last barrier between the server and the screen: students only ever see
// short, friendly English sentences — never stack traces, codes, DB or library text.
export const GENERIC = "Something went wrong. Please try again.";

const TECHNICAL = [
  /\bat\s+\S+\s+\(/, /\bstack\b/i, /Error:/, /\b(Type|Reference|Syntax|Range)Error\b/,
  /cannot read prop/i, /undefined|null is not/i, /\bE11000\b/, /mongo|mongoose|bson|objectid/i,
  /ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up/i, /status code \d{3}/i,
  /[{}[\]<>]|=>|\\n/, /https?:\/\/(?!jneetai\.com)/i, /\bsk-[\w-]{6,}|rzp_(live|test)_/i,
  /Path `|Cast to|Validator failed|zod|axios|fetch failed|Network Error/i,
];

/** Returns the text if it is a safe student-facing sentence, else the fallback. */
export function safeMessage(text, fallback = GENERIC) {
  if (typeof text !== "string") return fallback;
  const t = text.trim();
  if (!t || t.length > 180 || TECHNICAL.some((re) => re.test(t))) return fallback;
  return t;
}

/** Cleans an axios error in place so every `err.response?.data?.error || "..."` stays safe. */
export function shieldError(error) {
  const res = error?.response;
  if (!res) return error;
  const data = res.data && typeof res.data === "object" ? res.data : {};
  if (res.status >= 500 || typeof res.data !== "object") {
    res.data = { ...data, error: GENERIC, message: undefined, fieldErrors: undefined };
    return error;
  }
  // null → removed, so each screen shows its own friendly fallback text.
  if ("error" in data) data.error = safeMessage(data.error, null) ?? undefined;
  if ("message" in data) data.message = safeMessage(data.message, null) ?? undefined;
  if (Array.isArray(data.fieldErrors)) {
    data.fieldErrors = data.fieldErrors.map((f) => ({ ...f, message: safeMessage(f?.message, "Please check this field.") }));
  }
  res.data = data;
  return error;
}
