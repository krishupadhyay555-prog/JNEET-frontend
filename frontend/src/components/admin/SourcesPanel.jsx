// Founder ad report: which channel (utm_source) brings sign-ups AND paid
// students. Use it daily during a campaign to keep winners, stop losers.
import { useCallback, useEffect, useState } from "react";
import { Download, Megaphone } from "lucide-react";
import { adminSourceApi } from "../../api/adminGrowthApi.js";
import { PageLoader } from "../ui/PageLoader.jsx";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const DAYS = [1, 3, 7, 30];

export function SourcesPanel() {
  const [campaign, setCampaign] = useState("dec_launch");
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const params = { days, ...(campaign.trim() ? { campaign: campaign.trim() } : {}) };
  const load = useCallback(async (p) => {
    try { const r = await adminSourceApi.report(p); setData(r.data); setError(""); }
    catch { setError("Couldn't load the source report."); }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(params); }, [days, load]);

  const download = async () => {
    try {
      const r = await adminSourceApi.csv(params);
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a");
      a.href = url; a.download = `jneet-sources-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch { setError("Couldn't download the CSV."); }
  };

  return (
    <section className="bg-bg-card border border-bg-border rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-fg-primary"><Megaphone size={14} /> Sign-ups by source (ads)</h2>
        <div className="flex gap-1 flex-wrap items-center">
          <form onSubmit={(e) => { e.preventDefault(); load(params); }} className="flex gap-1">
            <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="Campaign (blank = all)" aria-label="Campaign"
              className="text-[12px] px-2 py-1 min-h-[32px] w-40 rounded-lg border border-bg-border bg-transparent text-fg-primary" />
            <button type="submit" className="text-[11.5px] px-2.5 py-1 min-h-[32px] rounded-lg border border-bg-border text-gray-600 hover:text-fg-primary">Apply</button>
          </form>
          {DAYS.map((d) => (
            <button key={d} aria-pressed={days === d} onClick={() => setDays(d)}
              className={`text-[11.5px] px-2.5 py-1 min-h-[32px] rounded-lg border ${days === d ? "bg-violet-600 border-violet-600 text-white" : "border-bg-border text-gray-600 hover:text-fg-primary"}`}>
              {d === 1 ? "24h" : `${d}d`}
            </button>
          ))}
          <button onClick={download} aria-label="Download CSV"
            className="text-[11.5px] px-2.5 py-1 min-h-[32px] rounded-lg border border-bg-border text-gray-600 hover:text-fg-primary flex items-center gap-1"><Download size={12} /> CSV</button>
        </div>
      </div>
      {error && <p className="text-xs text-tone-warn mb-2">{error}</p>}
      {!data ? <PageLoader size="sm" /> : data.rows.length === 0 ? (
        <p className="text-[12.5px] text-gray-600">No sign-ups for this filter yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead><tr className="text-gray-600 text-[11px] text-left">
              <th className="font-medium py-1.5 pr-3">Source</th><th className="font-medium pr-3 text-right">Sign-ups</th>
              <th className="font-medium pr-3 text-right">Paid</th><th className="font-medium pr-3 text-right">Conv.</th>
              <th className="font-medium pr-3 text-right">Revenue</th><th className="font-medium">Creator codes</th>
            </tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.source} className="border-t border-bg-border">
                  <td className="py-1.5 pr-3 text-fg-primary">{r.source}</td>
                  <td className="pr-3 text-right tabular-nums">{r.signups}</td>
                  <td className="pr-3 text-right tabular-nums">{r.paidStudents}</td>
                  <td className="pr-3 text-right tabular-nums">{r.conversion}%</td>
                  <td className="pr-3 text-right tabular-nums">{inr.format(r.revenue / 100)}</td>
                  <td className="text-gray-600">{Object.entries(r.creatorCodes).map(([c, n]) => `${c} ×${n}`).join(", ") || "—"}</td>
                </tr>
              ))}
              <tr className="border-t border-bg-border font-semibold text-fg-primary">
                <td className="py-1.5 pr-3">Total</td>
                <td className="pr-3 text-right tabular-nums">{data.totals.signups}</td>
                <td className="pr-3 text-right tabular-nums">{data.totals.paidStudents}</td>
                <td className="pr-3" /><td className="pr-3 text-right tabular-nums">{inr.format(data.totals.revenue / 100)}</td><td />
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
