// Local harness for tests/e2e/growth.spec.js: in-memory Mongo + our API on
// :5000. Seeds a student with one scored mock and one creator code.
// Run: node backend/scripts/e2e/growth-server.mjs  (then `npx vite` in frontend/)
import http from "node:http";
import { MongoMemoryServer } from "mongodb-memory-server";

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  NODE_ENV: "development", PORT: "5000", MONGO_URI: mongo.getUri("jneet_e2e"),
  JWT_SECRET: "e2e_jwt_secret_for_local_tests_only_123456789", COOKIE_SECRET: "e2e_cookie_secret_for_local_tests_only_12345",
  FRONTEND_URL: "http://localhost:5173",
});
const { default: mongoose } = await import("mongoose");
await mongoose.connect(process.env.MONGO_URI);
const { default: app } = await import("../../app.js");
const { default: User } = await import("../../models/User.js");
const { default: TestAttempt } = await import("../../models/TestAttempt.js");
const { default: Affiliate } = await import("../../models/Affiliate.js");

const u = await User.create({ name: "Krish Upadhyay", email: "e2e.growth@example.test", password: "Zx9-Quartz-Lamp", examMode: "NEET",
  isEmailVerified: true, isActive: true, dateOfBirth: new Date("2000-05-15"), referralCode: "KRISH7Q", targetExamPromptDismissed: true,
  consent: { termsVersion: "x", privacyVersion: "x", acceptedAt: new Date(), ageGroup: "adult", parentStatus: "not_required" } });
await Affiliate.create({ name: "Rahul", code: "RAHUL15", percent: 15, adultConfirmed: true });
const q = (chapter, r) => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter, type: "mcq", questionText: `A ${chapter} question`,
  options: ["one", "two", "three", "four"], correctIndex: 2, selectedIndex: r === "r" ? 2 : 1, timeSpentSec: 60, explanation: "Because." });
const rows = [q("Optics", "r"), q("Optics", "r"), q("Optics", "r"), q("Waves", "w"), q("Waves", "r")];
const att = await TestAttempt.create({ userId: u._id, examMode: "NEET", subject: "All Subjects", chapter: "NEET Full Test", mode: "test", questions: rows,
  totalQuestions: 5, correctCount: 4, wrongCount: 1, unattemptedCount: 0, score: 80, maxMarks: 20, marksObtained: 15, status: "submitted", submittedAt: new Date() });
http.createServer((_q, r) => r.end(String(att._id))).listen(5097);
app.listen(5000, () => console.log("E2E_READY"));
