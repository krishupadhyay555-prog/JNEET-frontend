// ============================================================
//  JNEET+ AI — components/settings/AiMemorySettings.jsx
//  AI memory: lets the AI mentor read a short summary of the student's
//  own study numbers (tests, mocks, revision, Mistake Notebook).
//  Study data only — never name, email or date of birth.
// ============================================================

import { useState } from "react";
import toast       from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import { userApi } from "../../api/userApi.js";

export function AiMemorySettings() {
  const { user, setStudent } = useAuth();
  const [saving, setSaving] = useState(false);
  const on = user?.aiMemory !== false;

  const toggle = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await userApi.updatePreferences({ aiMemory: !on });
      setStudent(res.data.student);
      toast.success(!on ? "AI memory is on" : "AI memory is off");
    } catch {
      toast.error("Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-start justify-between gap-4">
      <p className="text-xs text-gray-500 leading-relaxed">
        When on, the AI mentor sees a short summary of your test scores, weak chapters, revision and Mistake Notebook,
        so its advice fits you. It never sees your name, email or date of birth. Hidden while your All-India Mock is open.
      </p>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="AI memory"
        disabled={saving}
        onClick={toggle}
        className={`relative shrink-0 w-11 h-6 min-h-[24px] rounded-full transition-colors duration-200 disabled:opacity-60
          ${on ? "bg-violet-600" : "bg-bg-border"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}
