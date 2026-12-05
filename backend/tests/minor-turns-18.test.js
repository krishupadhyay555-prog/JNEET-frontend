import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { mailbox, clearMailbox } from "./mailbox.js";
import { connectTestDb, disconnectTestDb, client, registerBody } from "./helpers.js";
import User from "../models/User.js";
import { isAiLocked, ageGroupNow } from "../utils/studentPayload.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await User.deleteMany({}); clearMailbox(); });

describe("A minor who turns 18", () => {
  it("counts as an adult from the birthday: AI unlocks without parent approval", async () => {
    const c = client();
    const body = registerBody({ dateOfBirth: `${new Date().getFullYear() - 16}-03-03`, parentEmail: "parent.x@example.com" });
    await c.post("/api/auth/register").send(body);
    await c.post("/api/auth/verify-email").send({ email: body.email, otp: mailbox.verify.get(body.email) });
    expect((await c.get("/api/auth/me")).body.student.aiLocked).toBe(true);
    // Two years later (stored DOB moved back instead of waiting)
    await User.updateOne({ email: body.email }, { $set: { dateOfBirth: new Date(`${new Date().getFullYear() - 19}-03-03`) } });
    const me = (await c.get("/api/auth/me")).body.student;
    expect(me.aiLocked).toBe(false);
    expect(me.consent.ageGroup).toBe("adult");
  });

  it("unit: still minor before the birthday", () => {
    const u = { dateOfBirth: new Date("2009-01-10"), consent: { ageGroup: "minor", parentStatus: "pending" } };
    expect(ageGroupNow(u, new Date("2027-01-09T12:00:00Z"))).toBe("minor");
    expect(ageGroupNow(u, new Date("2027-01-10T12:00:00Z"))).toBe("adult");
    expect(isAiLocked({ ...u })).toBe(ageGroupNow(u) === "minor");
  });
});
