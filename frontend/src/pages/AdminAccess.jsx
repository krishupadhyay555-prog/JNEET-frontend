// ============================================================
//  JNEET+ AI — pages/AdminAccess.jsx  (/admin/access, founder only)
//  Second admin step: a code to the admin email + the separate admin
//  password → 30 minutes to preview Free / Pro / Elite / Pass without
//  paying. Nothing is bought or saved on the account; 5 wrong tries lock it.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ArrowLeft, KeyRound, ShieldCheck, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { adminAccessApi } from "../api/adminAccessApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useGoBack } from "../hooks/useGoBack.js";
import { PageLoader } from "../components/ui/PageLoader.jsx";

const PLANS = [["free", "Free"], ["pro", "Pro"], ["elite", "Elite"], ["pass", "Exam Pass"]];
const time = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
const field = "w-full min-h-[44px] rounded-xl border border-bg-border bg-bg-card px-3 text-sm";

export default function AdminAccess() {
  const { user, refreshUser } = useAuth();
  const goBack = useGoBack("/admin");
  const [s, setS] = useState(null);
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setS((await adminAccessApi.status()).data); } catch { setError("Couldn't load admin access."); }
  }, []);
  useEffect(() => { document.title = "Admin access — JNEET+ AI"; if (user?.isAdmin) load(); }, [user?.isAdmin, load]);

  if (!user?.isAdmin) return <Navigate to="/dashboard" replace />;

  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Try again.");
      if (err.response?.status === 423 || err.response?.status === 401) await load();
    } finally { setBusy(false); }
  };
  const sendCode = () => run(async () => { await adminAccessApi.code(); setSent(true); toast.success("Code sent to your admin email"); });
  const verify = (e) => { e.preventDefault(); run(async () => { await adminAccessApi.verify({ otp: otp.trim(), password }); setPassword(""); setOtp(""); setSent(false); await load(); }); };
  const preview = (as) => run(async () => { await adminAccessApi.preview(as); await load(); await refreshUser(); toast.success(as === "off" ? "Preview off" : `Previewing ${as}`); });
  const end = () => run(async () => { await adminAccessApi.end(); await load(); await refreshUser(); });

  return (
    <div className="min-h-screen bg-bg-base text-fg-primary">
      <nav className="border-b border-bg-border bg-bg-surface px-5 py-3.5 flex items-center gap-3 sticky top-0 z-10">
        <button type="button" onClick={goBack} aria-label="Back" title="Back" className="text-gray-500 hover:text-fg-primary p-1.5 rounded-lg hover:bg-bg-hover"><ArrowLeft size={16} /></button>
        <span className="font-semibold text-sm">Admin access</span>
      </nav>
      <main className="max-w-md mx-auto px-5 py-6 space-y-4">
        {!s && !error ? <PageLoader /> : (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {s && !s.ready ? (
              <p className="text-sm text-gray-600">The admin password isn&apos;t set up yet. Add <code>ADMIN_PASSWORD_HASH</code> on Render (see the PR notes), then come back.</p>
            ) : s?.lockedUntil ? (
              <p className="text-sm text-gray-600">Locked after 5 wrong tries. Try again after {time(s.lockedUntil)} IST.</p>
            ) : s?.elevated ? (
              <>
                <div className="flex items-start gap-3">
                  <ShieldCheck size={18} className="text-emerald-600 mt-0.5 shrink-0" />
                  <p className="text-sm">Admin session open until <strong>{time(s.expiresAt)} IST</strong>. Preview a plan — nothing is bought, nothing is saved on your account, you never appear on rank lists.</p>
                </div>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Preview a plan">
                  {PLANS.map(([id, label]) => (
                    <button key={id} type="button" disabled={busy} onClick={() => preview(id)} aria-pressed={s.preview === id}
                      className={`min-h-[44px] rounded-xl border text-sm font-semibold transition ${s.preview === id ? "bg-violet-600 text-white border-violet-600" : "border-bg-border hover:bg-bg-hover"}`}>
                      <Eye size={14} className="inline mr-1.5 -mt-0.5" />{label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  {s.preview && <button type="button" disabled={busy} onClick={() => preview("off")} className="flex-1 min-h-[44px] rounded-xl border border-bg-border text-sm font-semibold">Stop preview</button>}
                  <button type="button" disabled={busy} onClick={end} className="flex-1 min-h-[44px] rounded-xl border border-red-500/40 text-red-600 text-sm font-semibold">End admin session</button>
                </div>
              </>
            ) : (
              <form onSubmit={verify} className="space-y-3">
                <div className="flex items-start gap-3">
                  <KeyRound size={18} className="text-violet-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-gray-600">Step 2 for admins: a code goes to your admin email; enter it with your separate admin password. 5 wrong tries lock this for 30 minutes.</p>
                </div>
                <button type="button" disabled={busy} onClick={sendCode} className="w-full min-h-[44px] rounded-xl border border-bg-border text-sm font-semibold disabled:opacity-50">
                  {sent ? "Send a new code" : "Email me a code"}
                </button>
                <label className="block text-xs text-gray-600" htmlFor="admin-otp">6-digit code</label>
                <input id="admin-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} className={field} />
                <label className="block text-xs text-gray-600" htmlFor="admin-pass">Admin password (not your login password)</label>
                <input id="admin-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                <button type="submit" disabled={busy || otp.length !== 6 || !password} className="w-full min-h-[44px] rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-50">
                  {busy ? "Checking…" : "Open admin session (30 min)"}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
