// Local harness for tests/e2e/sweep.spec.js: in-memory Mongo + our API on
// :5000 with a JEE Pro student (tests, mistakes, notes) and an admin.
// Run: node backend/scripts/e2e/sweep-server.mjs  (then `npx vite` in frontend/)
import { MongoMemoryServer } from "mongodb-memory-server";

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  NODE_ENV: "development", PORT: "5000", MONGO_URI: mongo.getUri("jneet_sweep"),
  JWT_SECRET: "e2e_jwt_secret_for_local_tests_only_123456789", COOKIE_SECRET: "e2e_cookie_secret_for_local_tests_only_12345",
  FRONTEND_URL: "http://localhost:5173", ADMIN_EMAILS: "e2e.admin@example.test",
});
const { default: mongoose } = await import("mongoose");
await mongoose.connect(process.env.MONGO_URI);
const { default: app } = await import("../../app.js");
const { default: User } = await import("../../models/User.js");
const { default: TestAttempt } = await import("../../models/TestAttempt.js");
const { default: Question } = await import("../../models/Question.js");
const { default: Note } = await import("../../models/Note.js");
const { recordMistakes } = await import("../../services/mistakes.js");

const consent = { termsVersion: "x", privacyVersion: "x", acceptedAt: new Date(), ageGroup: "adult", parentStatus: "not_required" };
const base = { password: "Zx9-Quartz-Lamp", isEmailVerified: true, isActive: true, dateOfBirth: new Date("2000-05-15"), targetExamPromptDismissed: true, consent };
const u = await User.create({ ...base, name: "Asha Verma", email: "e2e.sweep@example.test", examMode: "JEE", plan: "pro", planExpiresAt: new Date(Date.now() + 20 * 864e5) });
await User.create({ ...base, name: "Founder", email: "e2e.admin@example.test", examMode: "NEET" });
const chapters = ["Kinematics", "Laws of Motion", "Current Electricity"];
await Question.insertMany(chapters.flatMap((chapter) => [1, 2, 3, 4, 5, 6].map((n) => ({ examMode: "JEE", subject: "Physics", chapter, difficulty: "easy",
  questionText: `${chapter} question ${n}: a body moves with $v = ${n}\\,\\text{m/s}$. Pick the right one.`, options: ["one", "two", "three", "four"], correctIndex: 1, explanation: "Because v is given." }))));
const q = (chapter, sel) => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter, type: "mcq", questionText: `A ${chapter} test question`,
  options: ["one", "two", "three", "four"], correctIndex: 2, selectedIndex: sel, timeSpentSec: 60, explanation: "Because." });
const rows = [q("Kinematics", 2), q("Kinematics", 1), q("Laws of Motion", null), q("Current Electricity", 0), q("Current Electricity", 2)];
const att = await TestAttempt.create({ userId: u._id, examMode: "JEE", subject: "All Subjects", chapter: "JEE Full Test", mode: "test", questions: rows,
  totalQuestions: 5, correctCount: 2, wrongCount: 2, unattemptedCount: 1, score: 40, maxMarks: 20, marksObtained: 6, durationMinutes: 180, status: "submitted", submittedAt: new Date() });
await recordMistakes(att.toObject(), new Date(Date.now() - 2 * 864e5));
await Note.create({ userId: u._id, content: "Kinematics: v = u + at. Watch the sign of a.", tag: "Physics" });
console.log(`ATTEMPT=${att._id}`);
app.listen(5000, () => console.log("E2E_READY"));
