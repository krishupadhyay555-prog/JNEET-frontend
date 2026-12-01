// ============================================================
//  JNEET+ AI — components/settings/AiMemorySettings.jsx
//  "AI remembers my study progress" (default on). When on, the AI
//  mentor gets a short summary of the student's own study numbers —
//  tests, mocks, revision, Mistake Notebook — never name, email, date
//  of birth, location, device or payment details. Off = nothing kept.
// ============================================================

import { useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { userApi } from "../../api/userApi.js";
import { Spinner } from "../ui/Spinner.jsx";

export function AiMemorySettings() {
  const { user, setStudent } = useAuth();
  const on = user?.aiMemory !== false;
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState({ state: "idle", text: "" });   // idle | loading | ready | error

  const toggle = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await userApi.updatePreferences({ aiMemory: !on });
      setStudent(res.data.student);
      setProfile({ state: "idle", text: "" });
      setOpen(false);
      toast.success(on ? "AI memory is off. Your saved study summary was deleted." : "AI memory is on.");
    } catch {
      toast.error("Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const show = async () => {
    const next = !open;
    setOpen(next);
    if (!next || profile.state === "ready" || profile.state === "loading") return;
    setProfile({ state: "loading", text: "" });
    try {
      const res = await userApi.getStudyProfile();
      setProfile({ state: "ready", text: res.data.profile?.text ?? "" });
    } catch {
      setProfile({ state: "error", text: "" });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p id="ai-memory-label" className="text-sm font-semibold text-fg-primary">AI remembers my study progress</p>
          <p className="text-[11px] text-gray-500 mt-1 leading-snug">
            Uses only your study numbers (scores, weak chapters, Mistake Notebook). Never your name, email, date of birth, location or payment details.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="ai-memory-label"
          disabled={saving}
          onClick={toggle}
          className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500
            ${on ? "bg-violet-600" : "bg-gray-400/50"}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-5" : ""}`} />
        </button>
      </div>

      {on && (
        <div>
          <button type="button" onClick={show} aria-expanded={open}
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-500 hover:text-violet-400 py-1">
            See what the AI remembers
            <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="mt-2 rounded-xl border border-bg-border bg-bg-panel p-3">
              {profile.state === "loading" && <div className="flex justify-center py-2"><Spinner size={16} /></div>}
              {profile.state === "error" && <p className="text-xs text-gray-500">Couldn't load it right now. Please try again.</p>}
              {profile.state === "ready" && (
                <pre className="whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed text-fg-secondary">{profile.text}</pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
