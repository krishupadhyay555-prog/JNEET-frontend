import { describe, it, expect, vi, afterEach } from "vitest";
import { streamAsk } from "./aiApi.js";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("streamAsk", () => {
  it("shows a 'taking too long' error after 60 s with no reply (no endless spinner)", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn((_u, { signal }) => new Promise((_r, rej) => {
      signal.addEventListener("abort", () => rej(Object.assign(new Error("aborted"), { name: "AbortError" })));
    })));
    const onError = vi.fn();
    streamAsk("hi", null, { onError });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/taking too long/), { code: "TIMEOUT" });
  });

  it("passes AI_PAUSED through as a code", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 503, json: async () => ({ code: "AI_PAUSED", error: "break" }) })));
    const onError = vi.fn();
    streamAsk("hi", null, { onError });
    await vi.waitFor(() => expect(onError).toHaveBeenCalled());
    expect(onError.mock.calls[0][1].code).toBe("AI_PAUSED");
  });
});
