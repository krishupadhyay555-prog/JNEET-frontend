// Study language (Dec 2026, founder): English for everyone until the student
// picks another one in Settings.
//   english  — default (new accounts)
//   hinglish — chosen in Settings
//   match    — "Match my language", chosen in Settings
//   auto     — OLD default that nobody picked → read as English (no DB script)
export function effectiveStudyLanguage(v) {
  return v === "hinglish" || v === "match" ? v : "english";
}
// What Settings sends → what we store ("auto" from an old app = Match my language).
export const storedStudyLanguage = (v) => (v === "auto" ? "match" : v);
