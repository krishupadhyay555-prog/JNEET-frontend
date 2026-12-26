// Pre-launch audit, 27 Dec 2026: each test failed before its fix.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import fs from "node:fs";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock("./api/testApi.js", () => ({ testApi: { getAttempt: vi.fn(), answerQuestion: vi.fn(), submit: vi.fn(), save: vi.fn() } }));
vi.mock("./api/notesApi.js", () => ({ notesApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }, bindOfflineUser: vi.fn(), clearOfflineData: vi.fn(async () => {}), flushOutbox: vi.fn(async () => {}) }));
vi.mock("./api/authApi.js", () => ({ authApi: { getMe: vi.fn(), logout: vi.fn() } }));
import { testApi } from "./api/testApi.js";
import { notesApi } from "./api/notesApi.js";
import { authApi } from "./api/authApi.js";
import RevisionSession from "./pages/RevisionSession.jsx";
import TestAttempt from "./pages/TestAttempt.jsx";
import Notes from "./pages/Notes.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { TestTimer } from "./components/tests/TestTimer.jsx";
import { isTypedNumber } from "./components/tests/cbtState.js";
import { relativeDay } from "./utils/istDay.js";
import { findOpenMock } from "./utils/openMock.js";

let root; let el;
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
async function show(node) { el = document.createElement("div"); document.body.append(el); root = createRoot(el); await act(async () => root.render(node)); await flush(); }
const page = (path, at, Page) => show(<MemoryRouter initialEntries={[at]}><Routes><Route path={path} element={createElement(Page)} /><Route path="*" element={<p>elsewhere</p>} /></Routes></MemoryRouter>);
const button = (text) => [...el.querySelectorAll("button")].find((b) => b.textContent.includes(text));
const q = (n, x = {}) => ({ questionId: `q${n}`, type: "mcq", subject: "Physics", chapter: "Kinematics", questionText: `Question ${n}`, options: ["a", "b", "c", "d"], selectedIndex: null, ...x });

beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); });
afterEach(async () => { await act(async () => root?.unmount()); root = null; el?.remove(); });

describe("parent payment link", () => {
  it("a /pay/<jwt> address (it contains dots) opens the app, not a 404", () => {
    const { rewrites } = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    const hit = rewrites.find((r) => new RegExp(`^${r.source.replace(/\/:\w+/g, "/[^/]+")}$`).test("/pay/eyJhbGci.eyJzdWIi.sig-_x"));
    expect(hit?.destination).toBe("/index.html");
  });
});

describe("Revision after a reload", () => {
  it("a skipped question shows its stored feedback and Next works", async () => {
    testApi.getAttempt.mockResolvedValue({ data: { attempt: { status: "in-progress", mode: "revision", questions: [q(1, { revealed: true }), q(2)] } } });
    testApi.answerQuestion.mockRejectedValue({ response: { status: 409, data: { code: "ALREADY_ANSWERED", feedback: { type: "mcq", isCorrect: false, selectedIndex: null, correctIndex: 2, explanation: "Stored reason", skipped: true } } } });
    await page("/revision/:attemptId", "/revision/a1", RevisionSession);
    expect(el.textContent).toContain("Question 2");            // starts at the first question not seen yet
    await act(async () => button("Previous").click()); await flush();
    expect(el.textContent).toContain("Stored reason");
    expect(button("Next").disabled).toBe(false);
  });
});

describe("full mock", () => {
  const attempt = (x = {}) => ({ _id: "m1", status: "in-progress", mode: "test", examMode: "JEE", durationMinutes: 180, maxMarks: 300, startedAt: new Date().toISOString(), questions: [q(1), q(2, { type: "numeric", options: [] })], ...x });
  it("a stray '-' is sent as unanswered, not as a wrong answer", async () => {
    expect(["-", ".", "1-2", "--5", "", null].some(isTypedNumber)).toBe(false);
    expect(["5", "-5", "2.50", ".5", "5."].every(isTypedNumber)).toBe(true);
    localStorage.setItem("jneet.attempt.m1", JSON.stringify({ answers: { q1: 2, q2: "-" } }));
    testApi.getAttempt.mockResolvedValue({ data: { attempt: attempt({ startedAt: new Date(Date.now() - 181 * 60_000).toISOString() }) } });
    testApi.submit.mockResolvedValue({ data: {} });
    await page("/test/attempt/:attemptId", "/test/attempt/m1", TestAttempt);
    expect(testApi.submit.mock.calls[0][1].answers).toMatchObject([{ questionId: "q1", selectedIndex: 2 }, { questionId: "q2", textAnswer: null }]);
  });
  it("offline at time-up: submits by itself when the network is back", async () => {
    testApi.getAttempt.mockResolvedValue({ data: { attempt: attempt({ startedAt: new Date(Date.now() - 181 * 60_000).toISOString() }) } });
    testApi.submit.mockRejectedValueOnce({ isNetworkError: true }).mockResolvedValue({ data: {} });
    await page("/test/attempt/:attemptId", "/test/attempt/m1", TestAttempt);
    expect(testApi.submit).toHaveBeenCalledTimes(1);
    await act(async () => window.dispatchEvent(new Event("online"))); await flush();
    expect(testApi.submit).toHaveBeenCalledTimes(2);
    expect(el.textContent).toBe("elsewhere");
  });
  it("'still being submitted' keeps the answers on the device", async () => {
    localStorage.setItem("jneet.attempt.m1", JSON.stringify({ answers: { q1: 2 } }));
    testApi.getAttempt.mockResolvedValue({ data: { attempt: attempt({ startedAt: new Date(Date.now() - 181 * 60_000).toISOString() }) } });
    testApi.submit.mockRejectedValue({ response: { status: 409, data: { code: "SUBMITTING", error: "wait" } } });
    await page("/test/attempt/:attemptId", "/test/attempt/m1", TestAttempt);
    expect(localStorage.getItem("jneet.attempt.m1")).toContain("q1");
  });
  it("the timer follows the server clock when the phone is 10 minutes fast", async () => {
    await show(<TestTimer startedAt={new Date(Date.now() - 600_000).toISOString()} durationMinutes={60} offsetMs={-600_000} />);
    expect(el.textContent).toMatch(/1:00:00|59:5\d/);
  });
  it("an unfinished mock is found again; a submitted one is cleaned up", async () => {
    localStorage.setItem("jneet.attempt.old", JSON.stringify({ at: 2 }));
    localStorage.setItem("jneet.attempt.m1", JSON.stringify({ at: 1 }));
    testApi.getAttempt.mockImplementation(async (id) => ({ data: { attempt: id === "old" ? attempt({ status: "submitted" }) : attempt() } }));
    expect(await findOpenMock("JEE")).toMatchObject({ id: "m1", minutesLeft: 180 });
    expect(localStorage.getItem("jneet.attempt.old")).toBeNull();
  });
});

describe("notes", () => {
  it("a failed save puts the text back in the editor", async () => {
    notesApi.list.mockResolvedValue({ data: { notes: [] } });
    notesApi.create.mockRejectedValue({ response: { status: 500, data: { error: "Server busy" } } });
    authApi.getMe.mockResolvedValue({ data: { student: { id: "s1", name: "A", examMode: "NEET" } } });
    await page("/notes", "/notes", () => <AuthProvider><Notes /></AuthProvider>);
    await act(async () => (button("New") ?? el.querySelector("[title*='ew']")).click());
    const area = el.querySelector("textarea");
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(area, "My long note"); area.dispatchEvent(new Event("input", { bubbles: true })); });
    await act(async () => button("Save").click()); await flush();
    expect(el.querySelector("textarea")?.value).toBe("My long note");
  });
});

describe("logout while offline", () => {
  it("the next open finishes the logout instead of signing back in", async () => {
    const Probe = () => { const a = useAuth(); return <button type="button" onClick={a.logout}>{a.user ? "in" : "out"}</button>; };
    authApi.getMe.mockResolvedValue({ data: { student: { id: "s1", name: "A", examMode: "NEET" } } });
    authApi.logout.mockRejectedValueOnce({ isNetworkError: true }).mockResolvedValue({});
    await show(<AuthProvider><Probe /></AuthProvider>);
    expect(el.textContent).toBe("in");
    await act(async () => button("in").click());
    await act(async () => root.unmount()); el.remove();
    await show(<AuthProvider><Probe /></AuthProvider>);
    expect(el.textContent).toBe("out");
    expect(authApi.logout).toHaveBeenCalledTimes(2);
  });
});

describe("Today / Yesterday", () => {
  it("uses the IST calendar day, not blocks of 24 hours", () => {
    expect(relativeDay("2026-12-26T17:30:00Z", new Date("2026-12-27T03:30:00Z"))).toBe("Yesterday");   // 11 PM → 9 AM
    expect(relativeDay("2026-12-26T19:00:00Z", new Date("2026-12-27T03:30:00Z"))).toBe("Today");       // 00:30 IST
  });
});

describe("theme", () => {
  it("muted text uses the per-theme greys (dark mode was showing near-invisible stock greys)", async () => {
    const { default: cfg } = await import("../tailwind.config.js");
    expect(cfg.theme.extend.textColor.gray[600]).toContain("--gray-600");
  });
});
