// Admin: download one student's data (DPDP access request). The email goes
// in the POST body, never in the URL.
import { useState } from "react";
import api from "../../api/axiosInstance.js";

export function DataExport() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const download = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const res = await api.post("/admin/users/export", { email }, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url; a.download = `jneet-user-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); URL.revokeObjectURL(url);
      setMsg("Downloaded.");
    } catch (err) {
      setMsg(err.response?.status === 404 ? "No student with that email." : "Couldn't download. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={download} className="rounded-2xl border border-black/10 dark:border-white/10 p-4 space-y-2">
      <p className="text-sm font-semibold">Student data export</p>
      <p className="text-xs opacity-70">For a student's data request. Enter their account email.</p>
      <div className="flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@email.com" aria-label="Student email"
          className="flex-1 min-h-[40px] rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 text-sm" />
        <button disabled={busy} className="min-h-[40px] px-4 rounded-lg bg-violet-600 text-white text-sm font-semibold disabled:opacity-50">{busy ? "…" : "Download"}</button>
      </div>
      {msg && <p className="text-xs" role="status">{msg}</p>}
    </form>
  );
}
