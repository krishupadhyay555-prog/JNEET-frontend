// "My coach" — the long-term Growth Coach (backend/services/growthCoach).
// Every number comes from the student's own tests; the AI (if on) only
// explains, and once a day. Labels are English; the coach's own text
// follows Study language. Hidden while the All-India Mock is open.
import { useEffect, useState } from "react";
import { GraduationCap, TrendingUp, RotateCcw } from "lucide-react";
import { learnApi } from "../../api/testApi.js";

const PATTERN = { concept: "Concept gap", calc: "Calculation slips", silly: "Silly mistakes (rushed)", time: "Too slow" };

export function GrowthCoach({ compact = false }) {
  const [state, setState] = useState({ status: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let off = false;
    learnApi.growth()
      .then(({ data }) => { if (!off) setState(data.source === "locked" || !data.coach ? { status: "hidden" } : { status: "ok", d: data }); })
      .catch(() => { if (!off) setState({ status: "error" }); });
    return () => { off = true; };
  }, [tick]);

  if (state.status === "hidden") return null;
  const c = state.d?.coach;

  return (
    <section className="glass-panel rounded-2xl p-5 space-y-4" aria-label="My coach" aria-busy={state.status === "loading"}>
      <p className="text-sm font-semibold flex items-center gap-2"><GraduationCap size={16} /> My coach</p>

      {state.status === "loading" && (
        <div className="space-y-2" aria-live="polite">
          {[0, 1, 2].map((i) => <div key={i} className="h-3 rounded bg-bg-border/70 animate-pulse" style={{ width: `${90 - i * 18}%` }} />)}
        </div>
      )}

      {state.status === "error" && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-600">Couldn&apos;t load your coach. Check your connection.</p>
          <button type="button" onClick={() => { setState({ status: "loading" }); setTick((t) => t + 1); }} className="min-h-[44px] px-3 text-xs font-semibold inline-flex items-center gap-1.5 rounded-xl border border-bg-border">
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {state.status === "ok" && (
        <>
          {c.lowData && <p className="text-xs leading-relaxed rounded-xl border border-bg-border px-3 py-2">{c.lowData}</p>}

          {c.strong?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Strong areas</p>
              <ul className="space-y-1">{c.strong.map((s) => <li key={s.chapter} className="text-xs"><span className="font-semibold">{s.chapter}</span> — {s.note}</li>)}</ul>
            </div>
          )}

          {c.weak?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Needs work</p>
              <ul className="space-y-2.5">
                {c.weak.map((w) => (
                  <li key={w.chapter} className="text-xs">
                    <p><span className="font-semibold">{w.chapter}</span> · <span className="text-gray-600">{PATTERN[w.pattern] ?? PATTERN.concept}</span></p>
                    {w.why && <p className="mt-0.5">{w.why}</p>}
                    {w.fixes?.length > 0 && <ul className="list-disc pl-4 mt-1 space-y-0.5">{w.fixes.map((f) => <li key={f}>{f}</li>)}</ul>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {c.progress?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-gray-600 mb-1.5 flex items-center gap-1"><TrendingUp size={12} /> Your progress</p>
              <ul className="space-y-1">{c.progress.map((p) => <li key={p.chapter} className="text-xs">{p.text}</li>)}</ul>
            </div>
          )}

          {!compact && c.plan?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Next 7 days</p>
              <ol className="space-y-1">{c.plan.map((t, i) => <li key={i} className="text-xs"><span className="font-semibold">Day {i + 1}:</span> {t.replace(/^Day\s*\d+\s*:\s*/i, "")}</li>)}</ol>
            </div>
          )}

          {c.nudge && <p className="text-xs text-gray-600">{c.nudge}</p>}
          {state.d.memoryOff && <p className="text-[10px] text-gray-600">AI memory is off — this coach uses only app rules. Turn it on in Settings for a personal AI coach.</p>}
        </>
      )}
    </section>
  );
}
