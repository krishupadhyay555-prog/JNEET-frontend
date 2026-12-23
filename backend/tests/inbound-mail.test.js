// support@ / privacy@ auto-reply via the ImprovMX webhook.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

vi.hoisted(() => { process.env.IMPROVMX_WEBHOOK_TOKEN = "t".repeat(40); });
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));

import InboundAck from "../models/InboundAck.js";
import { connectTestDb, disconnectTestDb, client } from "./helpers.js";
import { mailbox, clearMailbox } from "./mailbox.js";

const URL = `/api/inbound/improvmx/${"t".repeat(40)}?attachments=false`;
const mail = (over = {}) => ({
  headers: {}, to: [{ name: "", email: "support@jneetai.com" }], from: { name: "Asha Rao", email: "asha@example.com" },
  subject: "Payment issue", "message-id": "<abc@mail.example.com>", "return-path": { name: "", email: "bounce-123@example.com" }, text: "hi", ...over,
});

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await InboundAck.deleteMany({}); clearMailbox(); });

describe("inbound auto-reply", () => {
  it("replies once to the real sender (not the forwarder), from the alias they wrote to", async () => {
    const c = client();
    expect((await c.post(URL).send(mail())).status).toBe(200);
    expect(mailbox.inbound).toEqual([{ to: "asha@example.com", name: "Asha Rao", alias: "support", subject: "Payment issue", messageId: "<abc@mail.example.com>" }]);
    await c.post(URL).send(mail({ subject: "again" }));          // same sender same day → no second reply
    expect(mailbox.inbound).toHaveLength(1);
    await c.post(URL).send(mail({ from: { name: "Ravi", email: "ravi@example.com" }, to: [{ email: "privacy@jneetai.com" }] }));
    expect(mailbox.inbound[1]).toMatchObject({ to: "ravi@example.com", alias: "privacy" });
  });

  it("stays quiet for bots, lists, bounces, our own domain and other addresses", async () => {
    const c = client();
    for (const m of [
      mail({ from: { email: "no-reply@bank.com" } }),
      mail({ from: { email: "MAILER-DAEMON@gmail.com" } }),
      mail({ headers: { "Auto-Submitted": "auto-replied" } }),
      mail({ headers: { Precedence: "bulk" } }),
      mail({ headers: { "List-Unsubscribe": "<mailto:x@y.com>" } }),
      mail({ "return-path": { email: "" } }),
      mail({ from: { email: "support@jneetai.com" } }),
      mail({ to: [{ email: "random@jneetai.com" }] }),
      mail({ from: { email: "not-an-email" } }),
    ]) expect((await c.post(URL).send(m)).status).toBe(200);
    expect(mailbox.inbound).toHaveLength(0);
  });

  it("wrong or missing token → 404, nothing sent", async () => {
    const c = client();
    expect((await c.post("/api/inbound/improvmx/wrong").send(mail())).status).toBe(404);
    expect(mailbox.inbound).toHaveLength(0);
  });
});
