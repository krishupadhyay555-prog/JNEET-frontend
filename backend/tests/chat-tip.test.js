// Chat welcome tip: once per account (stored on the server, so a new
// device doesn't show it again), and once more only after a version bump.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import User from "../models/User.js";
import { connectTestDb, disconnectTestDb, signedInClient, client, STRONG_PASSWORD } from "./helpers.js";
import { chatTipDue, CHAT_TIP_VERSION } from "../config/tips.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await User.deleteMany({}); });

describe("chat welcome tip", () => {
  it("new account sees it; after 'seen' it's gone on every device", async () => {
    const { c, body, student } = await signedInClient();
    expect(student.chatTip).toBe(true);
    const r = await c.post("/api/user/chat-tip/seen");
    expect(r.status).toBe(200);
    expect(r.body.student.chatTip).toBe(false);
    const other = client();
    const login = await other.post("/api/auth/login").send({ email: body.email, password: STRONG_PASSWORD });
    expect(login.body.student.chatTip).toBe(false);
    expect((await other.get("/api/auth/me")).body.student.chatTip).toBe(false);
    await c.post("/api/user/chat-tip/seen");                        // twice is harmless
    expect((await User.findOne({ email: body.email }).lean()).chatTipSeen).toBe(CHAT_TIP_VERSION);
  });

  it("a version bump shows it once more; an older seen value never wins", () => {
    expect(chatTipDue({ chatTipSeen: 1 }, 1)).toBe(false);
    expect(chatTipDue({ chatTipSeen: 1 }, 2)).toBe(true);
    expect(chatTipDue({ chatTipSeen: 2 }, 2)).toBe(false);
    expect(chatTipDue({}, 1)).toBe(true);
  });

  it("needs a session", async () => {
    expect((await client().post("/api/user/chat-tip/seen")).status).toBe(401);
  });
});
