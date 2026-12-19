// Extra AI safety layer: instant admin switch + hourly spike guard.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
vi.hoisted(() => { process.env.ADMIN_EMAILS = "boss@example.com"; });
vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
import mongoose from "mongoose";
import AiSwitch from "../models/AiSwitch.js";
import AiUsage from "../models/AiUsage.js";
import { aiPaused, isOverBudget, _resetSwitchCache, _resetBudgetCache } from "../services/ai/budget.js";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";

beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([AiSwitch.deleteMany({}), AiUsage.deleteMany({})]);
  delete process.env.AI_PAUSED; delete process.env.AI_DAILY_BUDGET_INR; delete process.env.AI_HOURLY_BUDGET_INR;
  _resetSwitchCache(); _resetBudgetCache();
});

describe("admin AI switch", () => {
  it("admin pauses and resumes instantly; students can't reach it", async () => {
    const boss = await signedInClient({ email: "boss@example.com" });
    const kid = await signedInClient();
    expect((await kid.c.post("/api/admin/ai-switch").send({ paused: true })).status).toBe(404);
    expect((await boss.c.post("/api/admin/ai-switch").send({ paused: "yes" })).status).toBe(400);
    const p = await boss.c.post("/api/admin/ai-switch").send({ paused: true, reason: "test" });
    expect(p.status).toBe(200);
    expect(p.body.adminPaused).toBe(true);
    expect(aiPaused()).toBe(true);
    expect(await isOverBudget()).toBe(true);
    await boss.c.post("/api/admin/ai-switch").send({ paused: false });
    expect(aiPaused()).toBe(false);
    expect((await boss.c.get("/api/admin/ai-switch")).body).toMatchObject({ adminPaused: false, envPaused: false });
  });
});

describe("hourly spike guard", () => {
  it("auto-pauses when the last hour passes the hourly limit", async () => {
    process.env.AI_HOURLY_BUDGET_INR = "10";
    const day = new Date().toISOString().slice(0, 10);
    await AiUsage.create({ userId: new mongoose.Types.ObjectId(), day, model: "gpt-6-luna", inputTokens: 1, outputTokens: 1, costInr: 4 });
    expect(await isOverBudget()).toBe(false);
    await AiUsage.create({ userId: new mongoose.Types.ObjectId(), day, model: "gpt-6-luna", inputTokens: 1, outputTokens: 1, costInr: 7 });
    _resetBudgetCache(); _resetSwitchCache();
    process.env.AI_HOURLY_BUDGET_INR = "10";
    expect(await isOverBudget()).toBe(true);
    expect(aiPaused()).toBe(true);
  });

  it("defaults to a quarter of the daily budget", async () => {
    process.env.AI_DAILY_BUDGET_INR = "400";
    const { hourlyBudgetInr } = await import("../services/ai/budget.js");
    expect(hourlyBudgetInr()).toBe(100);
  });
});
