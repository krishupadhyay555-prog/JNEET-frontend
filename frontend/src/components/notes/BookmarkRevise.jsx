// "Revise these": a quick session over bookmarked questions. The answer is
// checked on the server; key + explanation appear only after answering.
import { useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, XCircle } from "lucide-react";
import { bookmarksApi } from "../../api/bookmarksApi.js";
import { CbtQuestion } from "../tests/CbtQuestion.jsx";
import { ExplainWithAi } from "../tests/ExplainWithAi.jsx";
import { MathTex } from "../learn/MathTex.jsx";

export function BookmarkRevise({ items, onDone }) {
  const [i, setI] = useState(0);
  const [value, setValue] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [right, setRight] = useState(0);
  const b = items[i];
  if (!b) return null;
  const typed = b.q.type === "numeric" || b.q.type === "fill_blank";
  const q = { ...b.q, questionId: b.q.questionId ?? b.id };

  const check = async () => {
    setBusy(true);
    try {
      const body = typed ? { textAnswer: value == null ? "" : String(value) } : { selectedIndex: value };
      const { data } = await bookmarksApi.check(b.id, body);
      setResult(data);
      if (data.correct) setRight((n) => n + 1);
    } catch {
      toast.error("Could not check the answer. Try again.");
    } finally { setBusy(false); }
  };
  const next = () => {
    if (i + 1 >= items.length) return onDone(right);
    setI(i + 1); setValue(null); setResult(null);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-600">Question {i + 1} of {items.length} · {b.subject} · {b.chapter}</p>
      {q.type === "fill_blank" ? (
        <div className="glass-panel rounded-2xl p-4 space-y-3">
          <p className="text-sm"><MathTex>{q.questionText}</MathTex></p>
          <input aria-label="Your answer" value={value ?? ""} onChange={(e) => setValue(e.target.value)} disabled={!!result}
            className="w-full min-h-[44px] rounded-xl border border-bg-border bg-bg-card px-3 text-sm" placeholder="Type the missing word" />
        </div>
      ) : (
        <CbtQuestion question={q} number={i + 1} value={value} onChange={result ? () => {} : (_id, v) => setValue(v)} />
      )}
      {!result ? (
        <button type="button" onClick={check} disabled={busy || value === null || value === ""}
          className="w-full min-h-[44px] rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-50">
          {busy ? "Checking…" : "Check answer"}
        </button>
      ) : (
        <div className="space-y-3">
          <div role="status" className={`rounded-xl p-3 text-sm font-semibold flex items-center gap-2 ${result.correct ? "bg-emerald-500/10 text-emerald-700" : "bg-red-500/10 text-red-600"}`}>
            {result.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {result.correct ? "Right!" : `Not yet. Answer: ${typed ? result.answers.join(" / ") : `option ${result.correctIndex + 1}`}.`}
          </div>
          {result.explanation && <p className="text-xs text-gray-600 bg-bg-panel border border-bg-border rounded-xl p-3"><MathTex>{result.explanation}</MathTex></p>}
          {q.source === "pyq" && <ExplainWithAi key={b.id} questionId={q.questionId} />}
          <button type="button" onClick={next} className="w-full min-h-[44px] rounded-xl border border-bg-border text-sm font-semibold">
            {i + 1 >= items.length ? "Finish" : "Next question"}
          </button>
        </div>
      )}
    </div>
  );
}
