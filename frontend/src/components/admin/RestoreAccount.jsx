// ============================================================
//  JNEET+ AI — components/admin/RestoreAccount.jsx
//  Founder: undo a student's own "Delete account" within the 30-day
//  grace (the account was only switched off; everything comes back).
// ============================================================
import { useState } from "react";
import api from "../../api/axiosInstance.js";

export function RestoreAccount() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      await api.post("/admin/users/restore", { email: email.trim() });
      setMsg({ ok: true, text: "Restored. The student can log in again with the same password." });
      setEmail("");
    } catch (err) {
      setMsg({ ok: false, text: err.response?.data?.error ?? "Could not restore. Try again." });
    } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-2">
      <label htmlFor="restore-email" className="text-xs text-gray-600 block">Student email (deleted in the last 30 days)</label>
      <div className="flex gap-2">
        <input id="restore-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com"
          className="min-h-[44px] flex-1 min-w-0 rounded-xl border border-bg-border bg-bg-card px-3 text-sm" />
        <button type="submit" disabled={busy || !email.trim()} className="min-h-[44px] px-4 rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-50">
          {busy ? "Restoring…" : "Restore"}
        </button>
      </div>
      {msg && <p role="status" className={`text-xs ${msg.ok ? "text-emerald-600" : "text-red-600"}`}>{msg.text}</p>}
    </form>
  );
}
