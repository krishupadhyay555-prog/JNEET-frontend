import { describe, it, expect, vi, afterEach } from "vitest";
import { ageFromDob } from "./ageFromDob.js";

afterEach(() => vi.useRealTimers());

describe("ageFromDob — IST birthdays (audit 21 Dec 2026)", () => {
  it("turns 18 at 00:00 IST, not 05:30 IST", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T19:00:00.000Z")); // 21 Dec 00:30 IST
    expect(ageFromDob("2008-12-21")).toBe(18);
    vi.setSystemTime(new Date("2026-12-20T18:00:00.000Z")); // 20 Dec 23:30 IST
    expect(ageFromDob("2008-12-21")).toBe(17);
  });
  it("rejects bad or future dates", () => {
    expect(ageFromDob("2010-02-30")).toBe(null);
    expect(ageFromDob("2999-01-01")).toBe(null);
    expect(ageFromDob("abc")).toBe(null);
  });
});
