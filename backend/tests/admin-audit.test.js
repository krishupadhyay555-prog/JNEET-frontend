import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });

import User from "../models/User.js";
import AdminAudit from "../models/AdminAudit.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => { await Promise.all([User.deleteMany({}), AdminAudit.deleteMany({})]); });

const settle = () => new Promise((r) => setTimeout(r, 100));

describe("admin audit log", () => {
  it("logs every admin request (no bodies), and only admins can read it", async () => {
    const { c } = await signedInClient({ email: "boss@example.com" });
    await c.get("/api/admin/stats");
    await c.patch("/api/admin/reports/64b000000000000000000001").send({ status: "fixed", note: "secret note" });
    await settle();
    const rows = await AdminAudit.find().sort({ createdAt: 1 }).lean();
    expect(rows.map((r) => `${r.method} ${r.path}`)).toEqual(["GET /api/admin/stats", "PATCH /api/admin/reports/:questionId"]);
    expect(rows[1].target).toBe("64b000000000000000000001");
    expect(JSON.stringify(rows)).not.toContain("secret note");
    const list = await c.get("/api/admin/audit");
    expect(list.status).toBe(200);
    expect(list.body.rows.length).toBeGreaterThanOrEqual(2);
    expect(list.body.rows[0].ipHash).toBeUndefined();

    const student = await signedInClient();
    expect((await student.c.get("/api/admin/audit")).status).toBe(404);
    await settle();
    expect(await AdminAudit.countDocuments({ path: "/api/admin/audit", status: 404 })).toBe(0);
  });
});
