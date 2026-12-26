// The last unfinished full mock on this device, so Back or a killed app
// doesn't strand a half-done paper. The server's clock keeps running.
import { testApi } from "../api/testApi.js";

const PREFIX = "jneet.attempt.";

export async function findOpenMock(examMode, now = Date.now()) {
  let keys = [];
  try {
    keys = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX))
      .map((k) => { let at = 0; try { at = JSON.parse(localStorage.getItem(k))?.at ?? 0; } catch { /* corrupt */ } return { k, at }; })
      .sort((a, b) => b.at - a.at).slice(0, 3);
  } catch { return null; }
  for (const { k } of keys) {
    try {
      const { data } = await testApi.getAttempt(k.slice(PREFIX.length));
      const a = data.attempt;
      if (a.status === "submitted") { localStorage.removeItem(k); continue; }
      if (a.mode !== "test" || a.allIndiaMockId || a.examMode !== examMode) continue;
      const endsAt = new Date(a.startedAt).getTime() + (a.durationMinutes ?? 0) * 60_000;
      return { id: a._id, minutesLeft: Math.min(a.durationMinutes ?? 0, Math.max(0, Math.ceil((endsAt - now) / 60_000))) };
    } catch (err) {
      if (err?.response?.status === 404) localStorage.removeItem(k);
    }
  }
  return null;
}
