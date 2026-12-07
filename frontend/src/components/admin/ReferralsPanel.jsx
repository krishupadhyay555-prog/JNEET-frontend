// Founder view of the invite programme: counts per status, and the
// flagged / blocked invites to approve or revoke. Emails are masked.
import { useCallback, useEffect, useState } from "react";
import { Users } from "lucide-react";
import { adminReferralApi } from "../../api/adminGrowthApi.js";
import { PageLoader } from "../ui/PageLoader.jsx";

const TABS = [["flagged", "Under review"], ["counted", "Counted"], ["pending", "Pending"], ["blocked", "Blocked"], ["over_limit", "Over limit"], ["revoked", "Revoked"]];
const dt = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—");

export function ReferralsPanel() {
  const [status, setStatus] = useState("flagged");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);

  const load = useCallback(async (s) => {
    try { const r = await adminReferralApi.list(s); setData(r.data); setError(""); }
    catch { setError("Couldn't load invites."); }
  }, []);
  useEffect(() => { load(status); }, [status, load]);

  const act = async (id, fn) => {
    setBusy(id);
    try { await fn(id); await load(status); }
    catch (e) { setError(e.response?.data?.error || "Couldn't update. Try again."); }
    finally { setBusy(null); }
  };

  return (
    <section className="bg-bg-card border border-bg-border rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-fg-primary"><Users size={14} /> Invites (referrals)</h2>
        <div className="flex gap-1 flex-wrap" role="tablist">
          {TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={status === k} onClick={() => setStatus(k)}
              className={`text-[11.5px] px-2.5 py-1 min-h-[32px] rounded-lg border ${status === k ? "bg-violet-600 border-violet-600 text-white" : "border-bg-border text-gray-600 hover:text-fg-primary"}`}>
              {label}{data?.counts ? ` · ${data.counts[k] ?? 0}` : ""}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="text-xs text-tone-warn mb-2">{error}</p>}
      {!data ? <PageLoader size="sm" /> : data.rows.length === 0 ? (
        <p className="text-[12.5px] text-gray-600">Nothing here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead><tr className="text-gray-600 text-[11px] text-left">
              <th className="font-medium py-1.5 pr-3">Inviter</th><th className="font-medium pr-3">Friend</th><th className="font-medium pr-3">Code</th>
              <th className="font-medium pr-3">Why</th><th className="font-medium pr-3">When</th><th className="font-medium" />
            </tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.id} className="border-t border-bg-border">
                  <td className="py-1.5 pr-3">{r.inviter}</td><td className="pr-3">{r.friend}</td><td className="pr-3 tabular-nums">{r.code}</td>
                  <td className="pr-3 text-gray-600">{r.reason ?? "—"}</td><td className="pr-3 text-gray-600">{dt(r.countedAt ?? r.createdAt)}</td>
                  <td className="text-right whitespace-nowrap">
                    {["flagged", "blocked", "over_limit"].includes(r.status) && (
                      <button disabled={busy === r.id} onClick={() => act(r.id, adminReferralApi.approve)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 text-white disabled:opacity-60 mr-1.5">Approve</button>
                    )}
                    {r.status !== "revoked" && (
                      <button disabled={busy === r.id} onClick={() => act(r.id, adminReferralApi.revoke)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-bg-border text-gray-600 hover:text-fg-primary disabled:opacity-60">Revoke</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
