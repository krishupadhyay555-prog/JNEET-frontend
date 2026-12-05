// Local harness for tests/e2e/coach.spec.js: in-memory Mongo + fake OpenAI
// (:5098) + our API on :5000. Seeds an Elite student with one scored mock.
// Run: node backend/scripts/e2e/coach-server.mjs  (then `npx vite` in frontend/)
import http from "node:http";
import { MongoMemoryServer } from "mongodb-memory-server";

const COACH = { headline: "You scored 39/68 with 69% accuracy. Thermodynamics cost the most.", weakAreas: [{ chapter: "Thermodynamics", reason: "5 wrong answers there, and an invented rank of 4321." }],
  thisWeek: [{ chapter: "Thermodynamics", task: "Read the OneShot, then redo your wrong questions." }], redo: [4, 5, 6, 77], timeStrategy: "", comparison: "" };
const fake = http.createServer((req, res) => {
  let body = ""; req.on("data", (c) => (body += c));
  req.on("end", () => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ output_text: JSON.stringify(COACH), usage: { input_tokens: 800, output_tokens: 200 } }));
  });
});
await new Promise((r) => fake.listen(5098, r));

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  NODE_ENV: "development", PORT: "5000", MONGO_URI: mongo.getUri("jneet_e2e"),
  JWT_SECRET: "e2e_jwt_secret_for_local_tests_only_123456789", COOKIE_SECRET: "e2e_cookie_secret_for_local_tests_only_12345",
  FRONTEND_URL: "http://localhost:5173", OPENAI_API_KEY: "fake-local-key", OPENAI_BASE_URL: "http://127.0.0.1:5098", AI_DAILY_BUDGET_INR: "",
});
const { default: mongoose } = await import("mongoose");
await mongoose.connect(process.env.MONGO_URI);
const { default: app } = await import("../../app.js");
const { default: User } = await import("../../models/User.js");
const { default: TestAttempt } = await import("../../models/TestAttempt.js");

const u = await User.create({ name: "E2E Student", email: "e2e.coach@example.test", password: "Zx9-Quartz-Lamp", examMode: "NEET",
  isEmailVerified: true, isActive: true, dateOfBirth: new Date("2000-05-15"), plan: "elite", planExpiresAt: new Date(Date.now() + 30 * 864e5) });
const q = (subject, chapter, r) => ({ questionId: new mongoose.Types.ObjectId(), subject, chapter, type: "mcq", questionText: `A ${chapter} question`,
  options: ["one", "two", "three", "four"], correctIndex: 2, selectedIndex: r === "r" ? 2 : r === "w" ? 1 : null, timeSpentSec: 70, explanation: "Because." });
const rows = [...Array(3).fill(0).map(() => q("Physics", "Thermodynamics", "r")), ...Array(5).fill(0).map(() => q("Physics", "Thermodynamics", "w")),
  ...Array(8).fill(0).map(() => q("Biology", "Cell Cycle", "r")), q("Chemistry", "Equilibrium", "s")];
const att = await TestAttempt.create({ userId: u._id, examMode: "NEET", subject: "All Subjects", chapter: "NEET Full Test", mode: "test", questions: rows,
  totalQuestions: 17, correctCount: 11, wrongCount: 5, unattemptedCount: 1, score: 65, maxMarks: 68, marksObtained: 39, status: "submitted", submittedAt: new Date() });
http.createServer((_q, r) => r.end(String(att._id))).listen(5097);
app.listen(5000, () => console.log("E2E_READY"));
