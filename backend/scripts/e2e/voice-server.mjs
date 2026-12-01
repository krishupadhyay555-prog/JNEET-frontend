// Local end-to-end harness for "Listen" (voice): in-memory MongoDB, a fake
// Sarvam server, the real backend on :5000 and one seeded Elite student with
// a chat that has an AI answer. Run: node backend/scripts/e2e/voice-server.mjs
// (then `npm run dev` in frontend/ and the Playwright spec). Test data only.
import http from "node:http";
import { MongoMemoryServer } from "mongodb-memory-server";

const fake = { calls: [], mode: "ok" };
const sarvam = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.url === "/_calls") { res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify(fake.calls)); }
    if (req.url.startsWith("/_mode/")) { fake.mode = req.url.slice(7); return res.end("ok"); }
    fake.calls.push(JSON.parse(body || "{}"));
    if (fake.mode === "429") { res.statusCode = 429; return res.end(JSON.stringify({ error: { code: "rate_limit_exceeded_error" } })); }
    res.setHeader("Content-Type", "application/json");
    // a valid, silent 1-frame MP3 (MPEG-1 Layer III, 32 kbps, 44.1 kHz)
    const frame = Buffer.alloc(104, 0); frame[0] = 0xff; frame[1] = 0xfb; frame[2] = 0x10; frame[3] = 0xc4;
    res.end(JSON.stringify({ request_id: "fake", audios: [Buffer.concat(Array(40).fill(frame)).toString("base64")] }));
  });
});
await new Promise((r) => sarvam.listen(5099, r));

const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  NODE_ENV: "development", PORT: "5000", MONGO_URI: mongo.getUri("jneet_e2e"),
  JWT_SECRET: "e2e_jwt_secret_for_local_tests_only_123456789", COOKIE_SECRET: "e2e_cookie_secret_for_local_tests_only_12345",
  FRONTEND_URL: "http://localhost:5173", SARVAM_API_KEY: "fake-local-key", SARVAM_BASE_URL: "http://127.0.0.1:5099",
  OPENAI_API_KEY: "", AI_DAILY_BUDGET_INR: "",
});
const { default: mongoose } = await import("mongoose");
await mongoose.connect(process.env.MONGO_URI);
const { default: app } = await import("../../app.js");
const { default: User } = await import("../../models/User.js");
const { default: Chat } = await import("../../models/Chat.js");

const u = await User.create({ name: "E2E Student", email: "e2e.voice@example.test", password: "Zx9-Quartz-Lamp", examMode: "JEE",
  isEmailVerified: true, isActive: true, dateOfBirth: new Date("2000-05-15"), plan: "elite", planExpiresAt: new Date(Date.now() + 30 * 864e5) });
await Chat.create({ userId: u._id, examMode: "JEE", sessions: [{ title: "Newton's laws", messages: [
  { role: "user", content: "Newton ka second law samjhao" },
  { role: "ai", content: "Newton ka **second law**: $F = ma$. Agar $m = 2$ kg aur $a = 9.8 m/s^2$, toh $F = 19.6$ N hota hai." },
] }] });
app.listen(5000, () => console.log("E2E_READY"));
