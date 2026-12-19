// ============================================================
//  JNEET+ AI — components/admin/AiSwitch.jsx
//  Founder: pause / resume all AI instantly (no Render redeploy).
// ============================================================
import { useEffect, useState } from "react";
import api from "../../api/axiosInstance.js";

const inr = (n) => `₹${Number(n ?? 0).toFixed(2)}`;

export function AiSwitch() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = () => api.get("/admin/ai-switch").then((r) => setS(r.data)).catch(() => setErr("Could not load AI status."));
  useEffect(() => { load(); }, []);

  const toggle = async () => {
    const pausing = !s.adminPaused;
    if (pausing && !window.confirm("Pause ALL AI now (chat, explain, coach, voice)?")) return;
    setBusy(true); setErr("");
    try {
      await api.post("/admin/ai-switch", { paused: pausing, reason: pausing ? "Paused from admin" : "" });
      await load();
    } catch { setErr("Could not change the switch. Try again."); }
    finally { setBusy(false); }
  };

  if (!s) return <p className="text-xs text-gray-600">{err || "Loading…"}</p>;
  const stopped = s.envPaused || s.adminPaused || s.spikePausedUntil;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm">
          AI is <strong className={stopped ? "text-red-500" : "text-emerald-500"}>{stopped ? "PAUSED" : "ON"}</strong>
          {s.envPaused && " (AI_PAUSED on Render)"}
          {s.spikePausedUntil && ` (spike guard until ${new Date(s.spikePausedUntil).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST)`}
        </p>
        <button type="button" onClick={toggle} disabled={busy}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold text-white disabled:opacity-50 ${s.adminPaused ? "bg-emerald-600" : "bg-red-600"}`}>
          {busy ? "Saving…" : s.adminPaused ? "Resume AI" : "Pause AI"}
        </button>
      </div>
      <p className="text-xs text-gray-600 tabular-nums">
        Today {inr(s.todaySpendInr)}{s.dailyBudgetInr ? ` of ${inr(s.dailyBudgetInr)} daily limit` : " (no daily limit set)"}
        {s.hourlyBudgetInr ? ` · auto-pause if one hour passes ${inr(s.hourlyBudgetInr)}` : ""}
      </p>
      {err && <p className="text-xs text-red-500">{err}</p>}
    </div>
  );
}
