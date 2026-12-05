import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import User from "../models/User.js";
import Chat from "../models/Chat.js";
import QuestionReport from "../models/QuestionReport.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User.deleteMany({}), Chat.deleteMany({}), QuestionReport.deleteMany({})]); clearMailbox(); });

async function withChat() {
  const s = await signedInClient();
  const u = await User.findOne({ email: s.body.email });
  const chat = await Chat.create({ userId: u._id, examMode: "NEET", sessions: [{ title: "Osmosis", messages: [
    { role: "user", content: "What is osmosis?" }, { role: "ai", content: "Osmosis is movement of solvent…" }] }] });
  const sess = chat.sessions[0];
  return { ...s, sessionId: String(sess._id), userMsg: String(sess.messages[0]._id), aiMsg: String(sess.messages[1]._id) };
}

describe("Report an AI answer", () => {
  it("stores the answer + question for the founder panel, once per message", async () => {
    const { c, sessionId, aiMsg } = await withChat();
    const r = await c.post("/api/chat/message/report").send({ sessionId, messageId: aiMsg, reason: "ai_wrong", note: "Wrong definition" });
    expect(r.status).toBe(200);
    await c.post("/api/chat/message/report").send({ sessionId, messageId: aiMsg, reason: "ai_unsafe" });
    const rows = await QuestionReport.find().lean();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ reason: "ai_unsafe", snapshot: { type: "ai_answer", questionText: "What is osmosis?" } });
    expect(rows[0].snapshot.explanation).toContain("Osmosis is movement");
  });

  it("only AI messages of your own chats; bad reason → 400", async () => {
    const { c, sessionId, userMsg, aiMsg } = await withChat();
    expect((await c.post("/api/chat/message/report").send({ sessionId, messageId: userMsg, reason: "ai_wrong" })).status).toBe(404);
    expect((await c.post("/api/chat/message/report").send({ sessionId, messageId: aiMsg, reason: "spam" })).status).toBe(400);
    const other = await signedInClient();
    expect((await other.c.post("/api/chat/message/report").send({ sessionId, messageId: aiMsg, reason: "ai_wrong" })).status).toBe(404);
  });
});
