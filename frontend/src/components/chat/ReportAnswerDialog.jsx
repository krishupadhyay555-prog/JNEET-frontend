// "Report this answer" on an AI mentor reply → founder's /admin report panel.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { chatApi } from "../../api/chatApi.js";

const REASONS = [
  { value: "ai_wrong",     label: "The answer is wrong" },
  { value: "ai_unsafe",    label: "Unsafe or not suitable for students" },
  { value: "ai_off_topic", label: "Off-topic or not helpful" },
  { value: "ai_other",     label: "Something else" },
];

export function ReportAnswerDialog({ sessionId, messageId, onClose }) {
  const [reason, setReason] = useState("ai_wrong");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const firstRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    firstRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); previous?.focus?.(); };
  }, [busy, onClose]);

  const send = async () => {
    setBusy(true);
    try {
      await chatApi.reportAnswer({ sessionId, messageId, reason, ...(note.trim() ? { note: note.trim() } : {}) });
      toast.success("Thanks — we'll review this answer.");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Couldn't send the report. Please try again.");
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:px-4 bg-black/55 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="report-title"
        className="w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl border border-bg-border bg-bg-surface shadow-card p-5 animate-scale-in">
        <h2 id="report-title" className="text-base font-bold text-fg-primary mb-1">Report this answer</h2>
        <p className="text-xs text-gray-600 mb-3">A copy of this answer and your question goes to our team for review.</p>
        <fieldset className="space-y-1.5 mb-3">
          <legend className="sr-only">Reason</legend>
          {REASONS.map((r, i) => (
            <label key={r.value} className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl border border-bg-border text-sm cursor-pointer has-[:checked]:border-violet-600/50 has-[:checked]:bg-violet-600/10">
              <input ref={i === 0 ? firstRef : undefined} type="radio" name="report-reason" value={r.value}
                checked={reason === r.value} onChange={() => setReason(r.value)} className="accent-violet-600" />
              {r.label}
            </label>
          ))}
        </fieldset>
        <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 500))} rows={2} maxLength={500}
          placeholder="What's wrong? (optional)" aria-label="Details (optional)"
          className="w-full rounded-xl border border-bg-border bg-bg-panel px-3 py-2 text-base sm:text-sm mb-4 resize-none" />
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={onClose} disabled={busy}
            className="min-h-[44px] px-4 rounded-xl border border-bg-border text-xs font-semibold text-gray-500 hover:text-fg-primary disabled:opacity-50">Cancel</button>
          <button type="button" onClick={send} disabled={busy}
            className="min-h-[44px] px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold disabled:opacity-50">
            {busy ? "Sending…" : "Send report"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
