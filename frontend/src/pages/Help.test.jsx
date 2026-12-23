import { describe, it, expect } from "vitest";
import { HELP_SECTIONS } from "../legal/help.js";

describe("Help & FAQ", () => {
  it("covers payments, login, mocks and privacy with support/privacy emails, never a personal Gmail", () => {
    const all = JSON.stringify(HELP_SECTIONS);
    expect(HELP_SECTIONS.map(([t]) => t)).toEqual(["Payments & plans", "Account & login", "Tests, mocks & AI", "Privacy & complaints"]);
    expect(all).toContain("support@jneetai.com");
    expect(all).toContain("privacy@jneetai.com");
    expect(all).not.toMatch(/gmail\.com/i);
  });
});
