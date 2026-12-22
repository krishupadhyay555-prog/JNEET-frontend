// AI coach under a test result (Elite / passes). Every number in it was
// computed by our server; the AI only explains. Hidden for other plans
// (DeepAnalysis already shows the Elite teaser).
import { useEffect, useState } from "react";
import { GraduationCap, RotateCcw } from "lucide-react";
import { learnApi } from "../../api/testApi.js";

const jump = (n) => document.getElementById(`q-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

export function AiCoach({ attemptId }) {
  const [tick, setTick] = useState(0);
  // Result is tagged with the request it belongs to, so a new attempt/retry
  // shows "loading" without a synchronous setState inside the effect.
  const reqKey = `${attemptId}:${tick}`;
  const [res, setState] = useState({ key: null, status: "loading" });
  const state = res.key === reqKey ? res : { status: "loading" };

  useEffect(() => {
    let off = false;
    learnApi.coach(attemptId)
      .then(({ data }) => { if (!off) setState({ key: reqKey, status: "ok", c: data.coach }); })
      .catch((err) => {
        const code = err.response?.data?.code;
        const status = err.response?.status;
        if (!off) setState({ key: reqKey, status: code === "PLAN_REQUIRED" || status === 404 || status === 409 ? "hidden" : "error" });
      });
    return () => { off = true; };
  }, [attemptId, tick, reqKey]);

  if (state.status === "hidden") return null;

  return (
    <section className="glass-panel rounded-2xl p-5 space-y-4" aria-label="Your test coach" aria-busy={state.status === "loading"}>
      <p className="text-sm font-semibold flex items-center gap-2"><GraduationCap size={16} /> Your test coach</p>

      {state.status === "loading" && (
        <div className="space-y-2" aria-live="polite">
          <p className="text-xs text-gray-600">Reading your answers…</p>
          {[0, 1, 2].map((i) => <div key={i} className="h-3 rounded bg-bg-border/70 animate-pulse" style={{ width: `${90 - i * 18}%` }} />)}
        </div>
      )}

      {state.status === "error" && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-600">Couldn't load the coach. Check your connection.</p>
          <button type="button" onClick={() => setTick((t) => t + 1)}
            className="min-h-[44px] px-3 text-xs font-semibold inline-flex items-center gap-1.5 rounded-xl border border-bg-border">
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {state.status === "ok" && (() => {
        const c = state.c;
        return (
          <>
            {c.headline && <p className="text-sm leading-relaxed">{c.headline}</p>}

            {c.weakAreas?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Where you lost marks</p>
                <ul className="space-y-2">
                  {c.weakAreas.map((w) => (
                    <li key={w.chapter} className="text-xs leading-relaxed">
                      <span className="font-semibold">{w.chapter}</span>{w.subject && <span className="text-gray-600"> · {w.subject}</span>}
                      <span className="block text-gray-700">{w.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {c.thisWeek?.length > 0 && (
              <div className="bg-bg-panel border border-bg-border rounded-xl p-3">
                <p className="text-[11px] font-semibold text-gray-600 mb-1">Study first this week</p>
                <ol className="text-xs space-y-1 list-decimal pl-4">
                  {c.thisWeek.map((t) => <li key={t.chapter}><span className="font-semibold">{t.chapter}:</span> {t.task}</li>)}
                </ol>
              </div>
            )}

            {c.redo?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Redo these questions first</p>
                <div className="flex flex-wrap gap-2">
                  {c.redo.map((n) => (
                    <button key={n} type="button" onClick={() => jump(n)} aria-label={`Go to question ${n}`}
                      className="min-w-[44px] min-h-[44px] px-2 rounded-xl border border-bg-border text-xs font-semibold tabular-nums hover:border-violet-600/40">
                      Q{n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {c.timeStrategy && <p className="text-xs leading-relaxed"><span className="font-semibold">Time: </span>{c.timeStrategy}</p>}
            {c.comparison && <p className="text-xs leading-relaxed"><span className="font-semibold">Compared with before: </span>{c.comparison}</p>}
            <p className="text-[10px] text-gray-600">Numbers come from your scored answers (+4 right, −1 wrong). The coach only explains them.</p>
          </>
        );
      })()}
    </section>
  );
}
