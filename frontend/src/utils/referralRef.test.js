import { describe, it, expect, beforeEach } from "vitest";
import { saveRef, readRef, captureRef } from "./referralRef.js";

beforeEach(() => { localStorage.clear(); document.cookie = "jn_ref=; Max-Age=0; Path=/"; });

describe("invite code storage", () => {
  it("keeps a valid code 30 days (uppercase), first code wins", () => {
    expect(saveRef("krish7q")).toBe("KRISH7Q");
    expect(readRef()).toBe("KRISH7Q");
    saveRef("OTHER99");
    expect(readRef()).toBe("KRISH7Q");
  });
  it("ignores junk and expired codes", () => {
    expect(saveRef("<script>")).toBeNull();
    localStorage.setItem("jn_ref", JSON.stringify({ code: "OLDCODE", at: Date.now() - 31 * 864e5 }));
    document.cookie = "jn_ref=; Max-Age=0; Path=/";
    expect(readRef()).toBeNull();
  });
  it("picks ?ref= up from a landing URL (share card QR)", () => {
    captureRef("?ref=asha7k&utm_source=share&utm_medium=card");
    expect(readRef()).toBe("ASHA7K");
  });
});
