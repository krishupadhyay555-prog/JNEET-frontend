// Telegram channel quiz bot: only our own bank MCQs, never repeats, never double-posts.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import Question from "../models/Question.js";
import TelegramPost from "../models/TelegramPost.js";
import { fitsTelegram, toPoll, tick, pickQuestions, selfCheck } from "../services/telegramQuiz.js";
import { connectTestDb, disconnectTestDb } from "./helpers.js";

const sent = [];
const sleep = async () => {};
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await Promise.all([Question.deleteMany({}), TelegramPost.deleteMany({})]);
  sent.length = 0;
  Object.assign(process.env, { TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHANNEL_ID: "@c", TELEGRAM_QUIZ_ENABLED: "true", TELEGRAM_BACKFILL: "5", TELEGRAM_QUIZ_SLOTS: "8,20" });
  vi.stubGlobal("fetch", async (url, init) => {
    sent.push({ method: url.split("/").pop(), body: JSON.parse(init.body) });
    return { status: 200, json: async () => ({ ok: true, result: { message_id: sent.length } }) };
  });
  const base = { examMode: "NEET", subject: "Biology", chapter: "Cell", difficulty: "easy", type: "mcq", correctIndex: 1, explanation: "Because." };
  await Question.insertMany([
    ...Array.from({ length: 8 }, (_, i) => ({ ...base, questionText: `Which organelle ${i}?`, options: ["A", "B", "C", "D"] })),
    { ...base, questionText: "Find $x^2$", options: ["1", "2", "3", "4"] },              // LaTeX → skipped
    { ...base, questionText: "Look at the figure", options: ["1", "2", "3", "4"], imageUrl: "/d.svg" }, // image → skipped
  ]);
});

describe("telegram quiz bot", () => {
  it("builds a valid quiz poll within Telegram limits", () => {
    const q = { examMode: "JEE", subject: "Physics", questionText: "x".repeat(270), options: ["a", "b", "c", "d"], correctIndex: 2, explanation: "y".repeat(500), type: "mcq" };
    expect(fitsTelegram(q)).toBe(true);
    const p = toPoll(q);
    expect(p.question.length).toBeLessThanOrEqual(300);
    expect(p.explanation.length).toBeLessThanOrEqual(200);
    expect(p).toMatchObject({ type: "quiz", correct_option_id: 2, is_anonymous: true });
    expect(fitsTelegram({ ...q, options: ["a", "a", "c", "d"] })).toBe(false);
  });

  it("first tick posts the backfill once; picks skip LaTeX/images; no repeats", async () => {
    expect(await tick(new Date("2026-12-21T05:00:00Z"), { sleep })).toBe(5);
    expect(await tick(new Date("2026-12-21T05:20:00Z"), { sleep })).toBe(0); // not a slot hour, backfill done
    const polls = sent.filter((s) => s.method === "sendPoll");
    expect(polls).toHaveLength(5);
    expect(polls.every((p) => !p.body.question.includes("$") && p.body.chat_id === "@c")).toBe(true);
    const left = await pickQuestions(10);
    expect(left).toHaveLength(3); // 8 good − 5 posted
  });

  it("one quiz per IST slot hour, even if two servers tick together", async () => {
    await tick(new Date("2026-12-21T00:00:00Z"), { sleep }); // backfill
    sent.length = 0;
    const at8ist = new Date("2026-12-22T02:35:00Z");
    const [a, b] = await Promise.all([tick(at8ist, { sleep }), tick(at8ist, { sleep })]);
    expect(a + b).toBe(1);
    expect(await tick(at8ist, { sleep })).toBe(0);
    const at20ist = new Date("2026-12-22T14:40:00Z");
    expect(await tick(at20ist, { sleep })).toBe(1);
    expect(sent.some((s) => s.method === "sendMessage" && s.body.text.includes("jneetai.com"))).toBe(true); // evening invite
  });

  it("retries the backfill on the next tick if Telegram refused everything", async () => {
    vi.stubGlobal("fetch", async () => ({ status: 400, json: async () => ({ ok: false, description: "Bad Request: chat not found" }) }));
    expect(await tick(new Date("2026-12-21T05:00:00Z"), { sleep })).toBe(0);
    vi.stubGlobal("fetch", async (url, init) => { sent.push({ method: url.split("/").pop(), body: JSON.parse(init.body) }); return { status: 200, json: async () => ({ ok: true, result: { message_id: 1 } }) }; });
    expect(await tick(new Date("2026-12-21T05:15:00Z"), { sleep })).toBe(5);
  });

  it("an old 'backfill done' marker from a failed run doesn't block it", async () => {
    await TelegramPost.create({ _id: "slot:backfill", kind: "slot" });
    expect(await tick(new Date("2026-12-21T05:00:00Z"), { sleep })).toBe(5);
  });

  it("self-check reports whether the bot can post", async () => {
    vi.stubGlobal("fetch", async (url) => {
      const m = url.split("/").pop();
      const result = m === "getMe" ? { id: 1, username: "b" } : m === "getChat" ? { title: "T", type: "channel" } : { status: "administrator", can_post_messages: true };
      return { status: 200, json: async () => ({ ok: true, result }) };
    });
    expect(await selfCheck()).toBe(true);
    vi.stubGlobal("fetch", async () => ({ status: 400, json: async () => ({ ok: false, description: "Bad Request: chat not found" }) }));
    expect(await selfCheck()).toBe(false);
  });

  it("does nothing when switched off", async () => {
    process.env.TELEGRAM_QUIZ_ENABLED = "false";
    expect(await tick(new Date(), { sleep })).toBe(0);
    expect(sent).toHaveLength(0);
  });
});
