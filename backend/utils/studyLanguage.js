// Study language (founder, 12 Dec 2026): only two choices for now —
//   english  — default for everyone
//   hinglish — only if the student picks it in Settings
// Old stored values ("auto", "match") are read and saved as English.
export function effectiveStudyLanguage(v) {
  return v === "hinglish" ? "hinglish" : "english";
}
export const storedStudyLanguage = (v) => (v === "hinglish" ? "hinglish" : "english");
