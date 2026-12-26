// Pre-launch audit, 27 Dec 2026: deploys, the weekly All-India paper and page weight.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import http from "node:http";
import { connectTestDb, disconnectTestDb, signedInClient } from "./helpers.js";
import { createShutdown } from "../utils/shutdown.js";
import { keepUsable, ALL_INDIA_MIX, windowFor, currentWeekKey, previousWeekKey } from "../services/allIndiaMock.js";
import { pyqPools, pyqSnapshot } from "../services/pyqPool.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import TestAttempt from "../models/TestAttempt.js";

vi.mock("../services/emailService.js", async (orig) => (await import("./mailbox.js")).mailMock(orig));
beforeAll(connectTestDb);
afterAll(disconnectTestDb);
beforeEach(() => AllIndiaMock.deleteMany({}));

describe("deploy (SIGTERM)", () => {
  it("a request in progress finishes before the database closes", async () => {
    const log = [];
    const server = http.createServer(async (q, r) => { await new Promise((s) => setTimeout(s, 150)); log.push("answered"); r.end("ok"); });
    await new Promise((s) => server.listen(0, s));
    const reply = fetch(`http://127.0.0.1:${server.address().port}`).then((r) => r.text());
    await new Promise((s) => setTimeout(s, 40));
    const exit = vi.fn();
    const stop = createShutdown({ server, closeDb: async () => { log.push("db closed"); }, exit });
    await Promise.all([stop("SIGTERM"), stop("SIGTERM")]);
    expect(await reply).toBe("ok");
    expect(log).toEqual(["answered", "db closed"]);
    expect(exit).toHaveBeenCalledTimes(1);
  });
  it("a request that never ends can't block the deploy", async () => {
    const server = http.createServer(() => {});
    await new Promise((s) => server.listen(0, s));
    fetch(`http://127.0.0.1:${server.address().port}`).catch(() => {});
    await new Promise((s) => setTimeout(s, 40));
    const exit = vi.fn();
    await createShutdown({ server, closeDb: async () => {}, exit, waitMs: 100 })("SIGTERM");
    expect(exit).toHaveBeenCalledWith(0);
  });
});

describe("All-India PYQs over many weeks", () => {
  for (const exam of ["NEET", "JEE"]) it(`${exam}: 20 Sundays in a row always have enough PYQs, newest papers never repeated`, () => {
    const papers = [];                                  // newest first
    for (let week = 0; week < 20; week += 1) {
      const used = keepUsable(exam, papers);
      const refs = [];
      for (const [subject, need] of Object.entries(ALL_INDIA_MIX[exam])) for (const t of ["mcq", "numeric"]) {
        if (!need[t]) continue;
        const free = pyqPools()[exam][subject][t].filter((p) => !used.has(p.ref));
        expect(free.length, `week ${week + 1} ${subject} ${t}`).toBeGreaterThanOrEqual(need[t]);
        refs.push(...free.sort(() => Math.random() - 0.5).slice(0, need[t]).map((p) => p.ref));
      }
      for (const recent of papers.slice(0, 3)) expect(refs.some((r) => recent.includes(r))).toBe(false);
      papers.unshift(refs);
    }
  });
});

describe("All-India page", () => {
  it("shows the right counts without loading every question of every past paper", async () => {
    const { c } = await signedInClient({ examMode: "JEE" });
    const qs = pyqPools().JEE.Physics.mcq.slice(0, 4).map(pyqSnapshot);
    qs.push({ ...qs[0], source: "bank", pyqRef: undefined, questionText: "Bank question" });
    const now = currentWeekKey();
    let wk = now;
    for (let i = 0; i < 4; i += 1) { await AllIndiaMock.create({ examMode: "JEE", weekKey: wk, title: `Mock ${wk}`, durationMinutes: 180, maxMarks: 20, questions: qs, ...windowFor(wk, 180) }); wk = previousWeekKey(wk); }
    const spy = vi.spyOn(AllIndiaMock, "find");
    const r = await c.get("/api/all-india");
    expect(r.body.current).toMatchObject({ weekKey: now, totalQuestions: 5, pyqCount: 4 });
    expect(r.body.last).toMatchObject({ weekKey: previousWeekKey(now), totalQuestions: 5 });
    expect(r.body.practice).toHaveLength(3);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
  it("the AI's 'anything new?' lookup has an index", () => {
    expect(TestAttempt.schema.indexes().some(([k]) => JSON.stringify(k) === JSON.stringify({ userId: 1, examMode: 1, updatedAt: -1 }))).toBe(true);
  });
});
