import { describe, it, expect } from "vitest";
import { safeMessage, shieldError, GENERIC } from "./safeError.js";

describe("error shield", () => {
  it("keeps friendly sentences", () => {
    expect(safeMessage("Your NEET Pass is already active till 31 May 2027.")).toBe("Your NEET Pass is already active till 31 May 2027.");
  });
  it("hides technical text", () => {
    for (const t of ["TypeError: Cannot read properties of undefined", "E11000 duplicate key", "connect ECONNREFUSED 127.0.0.1", "Request failed with status code 500", "Path `email` is required.", "x".repeat(300), "{\"a\":1}"]) {
      expect(safeMessage(t)).toBe(GENERIC);
    }
  });
  it("5xx and non-JSON responses always become generic", () => {
    const e1 = shieldError({ response: { status: 500, data: { error: "MongoServerError: boom" } } });
    expect(e1.response.data.error).toBe(GENERIC);
    const e2 = shieldError({ response: { status: 502, data: "<html>Bad gateway</html>" } });
    expect(e2.response.data.error).toBe(GENERIC);
  });
  it("4xx technical text is removed so the screen's own fallback shows", () => {
    const e = shieldError({ response: { status: 400, data: { error: "CastError: Cast to ObjectId failed", fieldErrors: [{ message: "zod: invalid" }] } } });
    expect(e.response.data.error).toBeUndefined();
    expect(e.response.data.fieldErrors[0].message).toBe("Please check this field.");
  });
});
