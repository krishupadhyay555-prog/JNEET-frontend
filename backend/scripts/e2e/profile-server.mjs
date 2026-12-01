// Local end-to-end harness for the study profile + "AI remembers my study
// progress" setting: in-memory MongoDB, the real backend on :5000, one
// adult JEE student with a few submitted attempts and mistakes. Test data only.
// Run: node backend/scripts/e2e/profile-server.mjs  (+ `npx vite` in frontend/)
import { MongoMemoryServer } from "mongodb-memory-server";

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  NODE_ENV: "development", PORT: "5000", MONGO_URI: mongo.getUri("jneet_e2e"),
  JWT_SECRET: "e2e_jwt_secret_for_local_tests_only_123456789", COOKIE_SECRET: "e2e_cookie_secret_for_local_tests_only_12345",
  FRONTEND_URL: "http://localhost:5173", OPENAI_API_KEY: "",
});
const { default: mongoose } = await import("mongoose");
await mongoose.connect(process.env.MONGO_URI);
const { default: app } = await import("../../app.js");
const { default: User } = await import("../../models/User.js");
const { default: TestAttempt } = await import("../../models/TestAttempt.js");
const { default: MistakeEntry } = await import("../../models/MistakeEntry.js");

const u = await User.create({ name: "E2E Student", email: "e2e.profile@example.test", password: "Zx9-Quartz-Lamp", examMode: "JEE",
  isEmailVerified: true, isActive: true, dateOfBirth: new Date("2000-05-15"), targetExam: "JEE_MAIN_2027" });
const q = (chapter, sel) => ({ questionId: new mongoose.Types.ObjectId(), subject: "Physics", chapter, questionText: "q", options: ["a", "b", "c", "d"], correctIndex: 1, selectedIndex: sel, timeSpentSec: 90 });
const qs = [...Array(6)].map(() => q("Rotational Motion", 2)).concat([...Array(2)].map(() => q("Rotational Motion", 1)), [...Array(6)].map(() => q("Kinematics", 1)));
await TestAttempt.create({ userId: u._id, examMode: "JEE", subject: "All Subjects", chapter: "JEE Full Test", mode: "test", questions: qs,
  totalQuestions: qs.length, maxMarks: qs.length * 4, marksObtained: 8 * 4 - 6, status: "submitted", submittedAt: new Date(Date.now() - 864e5) });
await MistakeEntry.create({ userId: u._id, examMode: "JEE", key: "bank:e2e", subject: "Physics", chapter: "Rotational Motion", q: {}, wrongCount: 2, nextReviewAt: new Date() });
app.listen(5000, () => console.log("E2E_READY"));
