import { describe, it, expect } from "vitest";
import { planFromUser } from "./planState.js";

describe("planFromUser — extend window (audit 21 Dec 2026)", () => {
  it("opens at 00:00 IST of the day shown, same as the server", () => {
    const user = { plan: "pro", planExpiresAt: "2027-01-10T18:29:59.000Z" };
    const v = planFromUser(user, Date.parse("2027-01-02T18:31:00.000Z"));
    expect(v.extendFrom.toISOString()).toBe("2027-01-02T18:30:00.000Z");
    expect(v.canExtend).toBe(true);
    expect(planFromUser(user, Date.parse("2027-01-02T18:29:00.000Z")).canExtend).toBe(false);
  });
});
