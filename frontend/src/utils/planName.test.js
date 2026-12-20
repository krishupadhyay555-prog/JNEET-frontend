import { describe, it, expect } from "vitest";
import { planName, passActive } from "./planName.js";

const later = new Date(Date.now() + 86400000).toISOString();
const earlier = new Date(Date.now() - 86400000).toISOString();

describe("planName", () => {
  it("shows an active pass as the exam pass", () => {
    expect(planName({ plan: "pro", passUntil: later, passExam: "NEET" })).toBe("NEET Pass");
    expect(passActive({ plan: "pro", passUntil: later })).toBe(true);
  });
  it("falls back to the tier name", () => {
    expect(planName({ plan: "pro", passUntil: earlier, passExam: "NEET" })).toBe("Pro");
    expect(planName({ plan: "elite", passUntil: later, passExam: "JEE" })).toBe("Elite");
    expect(planName({ plan: "free" })).toBe("Free");
  });
});
