// ============================================================
//  JNEET+ AI — models/TestAttempt.js  (v2 — Test/Revision modes)
//  ADDED:
//    - mode: "test" | "revision" — distinguishes a full NEET/JEE-
//      pattern mock (timed, negative-marked, no explanations shown)
//      from chapter-wise practice (no timer, explanations shown).
//    - maxMarks / marksObtained — for "test" mode's +4/-1 scoring
//      (720 for NEET, 300 for JEE). Computed on submit regardless
//      of mode (harmless for revision — just an extra number),
//      but only meaningfully DISPLAYED for test mode.
//    - subject/chapter added to EACH question snapshot — needed
//      because a full test spans MULTIPLE subjects/chapters, unlike
//      chapter-wise revision where every question shares the same
//      one. This is also what the next step (auto-calculated WMS)
//      will aggregate on.
//  Everything else UNCHANGED.
// ============================================================

import mongoose from "mongoose";

const attemptQuestionSchema = new mongoose.Schema(
  {
    questionId:    { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    subject:       { type: String, required: true },
    chapter:       { type: String, required: true },
    // "fill_blank": options is empty, correctIndex is 0 and the server
    // records selectedIndex 0 (correct) / 1 (wrong) / null (skipped), so
    // scoring, WMS and analytics treat both kinds the same way.
    // "numeric": a JEE numerical-value PYQ — the student types a number;
    // like fill_blank, correctIndex is 0 and selectedIndex 0 / 1 / null.
    type:          { type: String, enum: ["mcq", "fill_blank", "numeric"], default: "mcq" },
    // "pyq": a real previous-year question shown as NTA's own image with its
    // paper label (exam · date · shift). Its text may be empty (image only).
    source:        { type: String, enum: ["bank", "pyq"], default: "bank" },
    pyqRef:        { type: String, default: undefined },   // "<paper id>#<number>"
    pyqLabel:      { type: String, default: undefined },   // "JEE Main 2025 · 2 April · Shift 1"
    questionText:  { type: String, required: function () { return this.source !== "pyq"; }, default: "" },
    options:       { type: [String], default: [] },
    correctIndex:  { type: Number, required: true },
    selectedIndex: { type: Number, default: null },
    answers:       { type: [String], default: undefined },
    textAnswer:    { type: String, default: null },
    imageUrl:      { type: String, default: null },
    imageW:        { type: Number, default: undefined },     // printed width (pt) of a PYQ image
    figUrl:        { type: String, default: undefined },
    optionImages:  { type: [String], default: undefined },   // PYQ options drawn as NTA images
    optionImageW:  { type: [Number], default: undefined },
    optionsInImage:{ type: Boolean, default: undefined },    // NEET: options printed inside the question image
    explanation:   { type: String, default: "" },
    timeSpentSec:  { type: Number, default: undefined },   // test mode: seconds the student spent on it
    revealedAt:    { type: Date, default: undefined },     // revision: key shown (answered or skipped) — locked
    // All-India autosave (server copy of the answer before the deadline)
    savedIndex:    { type: Number, default: undefined },
    savedText:     { type: String, default: undefined },
  },
  { _id: false }
);

const testAttemptSchema = new mongoose.Schema(
  {
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    examMode: { type: String, enum: ["NEET", "JEE"], required: true },

    // For revision: the actual subject/chapter. For a full test:
    // a descriptive label ("All Subjects" / "NEET Full Test") —
    // the REAL per-subject breakdown lives on each question above.
    subject:  { type: String, required: true },
    chapter:  { type: String, required: true },

    mode: {
      type: String,
      enum: ["test", "revision"],
      default: "revision",
    },

    difficultyMix: {
      easy:     { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      tough:    { type: Number, default: 0 },
    },

    questions: { type: [attemptQuestionSchema], default: [] },

    // Set when this attempt is a student's sitting of the weekly All-India Mock
    // (models/AllIndiaMock.js). One per student per mock.
    allIndiaMockId: { type: mongoose.Schema.Types.ObjectId, ref: "AllIndiaMock", default: undefined },
    mistakesLogged: { type: Boolean, default: false },   // wrong/skipped copied to the Mistake Notebook

    totalQuestions:   { type: Number, required: true },
    correctCount:     { type: Number, default: 0 },
    wrongCount:       { type: Number, default: 0 },
    unattemptedCount: { type: Number, default: 0 },
    score:            { type: Number, default: null }, // percentage, 0-100 (revision display)

    // Test-mode (+4/-1) scoring — null for revision attempts.
    maxMarks:      { type: Number, default: null }, // 720 (NEET) / 300 (JEE)
    marksObtained: { type: Number, default: null }, // correct*4 - wrong*1

    // Full mocks are timed (NEET 200 min / JEE 180 min); null for revision.
    durationMinutes: { type: Number, default: null },

    status: {
      type: String,
      enum: ["in-progress", "submitted"],
      default: "in-progress",
    },

    startedAt:   { type: Date, default: Date.now },
    submittedAt: { type: Date, default: null },
    // Short lock while a submit is being scored, so a double-tap / second
    // tab can't score the same attempt twice (or overwrite the marks).
    submittingAt: { type: Date, default: null },

    // Server-side deadline (startedAt + duration + 2 min grace).
    // late: a practice mock submitted after it — result kept, but left out
    //       of trends (deep analysis, AI coach, AI memory).
    // scoredFromAutosave: an All-India Mock submitted after it — scored
    //       ONLY from answers the server autosaved before the deadline.
    lastSavedAt:        { type: Date, default: null },
    late:               { type: Boolean, default: false },
    // An All-India past paper taken as practice (Dec 2026): no rank, and left
    // out of trends / WMS / Growth Coach / AI memory (like `late`).
    practiceOfMockId:   { type: mongoose.Schema.Types.ObjectId, ref: "AllIndiaMock", default: null },
    scoredFromAutosave: { type: Boolean, default: false },
  },
  { timestamps: true }
);

testAttemptSchema.index({ userId: 1, examMode: 1, subject: 1, chapter: 1, status: 1, submittedAt: -1 });

// Used by the (upcoming) auto-calculated WMS aggregation — groups
// a user's submitted attempts by each question's own subject.
testAttemptSchema.index({ userId: 1, status: 1, "questions.subject": 1 });
// History / WMS / analysis lists: { userId, examMode, status } sorted by submittedAt;
// "recent mocks" (PYQ avoid list): { userId, examMode, mode } sorted by startedAt.
testAttemptSchema.index({ userId: 1, examMode: 1, status: 1, submittedAt: -1 });
testAttemptSchema.index({ userId: 1, examMode: 1, mode: 1, startedAt: -1 });
// "Did anything change since the last chat?" on every AI message (services/studyProfile.js).
testAttemptSchema.index({ userId: 1, examMode: 1, updatedAt: -1 });

// All-India Mock: one sitting per student per mock; the rank list reads all sittings of a mock.
testAttemptSchema.index({ allIndiaMockId: 1, userId: 1 }, { unique: true, partialFilterExpression: { allIndiaMockId: { $exists: true } } });
testAttemptSchema.index({ allIndiaMockId: 1, status: 1, marksObtained: -1 }, { partialFilterExpression: { allIndiaMockId: { $exists: true } } });

export { attemptQuestionSchema };
export default mongoose.model("TestAttempt", testAttemptSchema);