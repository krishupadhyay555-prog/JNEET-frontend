// Founder view of creator (affiliate) codes: add a creator, turn codes
// on/off, sales / refunds / commission due, CSV export, mark payable
// commissions as paid. No automatic payouts.
import { useCallback, useEffect, useState } from "react";
import { BadgePercent, Download } from "lucide-react";
import { adminAffiliateApi } from "../../api/adminGrowthApi.js";
import { PageLoader } from "../ui/PageLoader.jsx";

const rs = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const dt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit", timeZone: "Asia/Kolkata" }) : "—");
const EMPTY = { name: "", code: "", percent: 15, contact: "", adultConfirmed: false };

export function AffiliatesPanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState(new Set());

  const load = useCallback(async () => {
    try { const r = await adminAffiliateApi.report(); setData(r.data); setError(""); }
    catch { setError("Couldn't load creator codes."); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError("");
    try { await fn(); await load(); }
    catch (e) { setError(e.response?.data?.error || e.response?.data?.fieldErrors?.[0]?.message || "Couldn't save. Try again."); }
    finally { setBusy(false); }
  };

  const create = (e) => {
    e.preventDefault();
    run(async () => {
      await adminAffiliateApi.create({ ...form, percent: Number(form.percent) || 15, code: form.code.trim().toUpperCase() });
      setForm(EMPTY);
    });
  };

  const exportCsv = () => run(async () => {
    const r = await adminAffiliateApi.csv();
    const url = URL.createObjectURL(r.data);
    const a = document.createElement("a");
    a.href = url; a.download = `jneet-affiliates-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });

  const payable = data?.sales.filter((s) => s.state === "payable") ?? [];
  const input = "min-h-[36px] rounded-lg border border-bg-border bg-bg-panel px-2.5 text-[12.5px]";

  return (
    <section className="bg-bg-card border border-bg-border rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-fg-primary"><BadgePercent size={14} /> Creator codes (affiliates)</h2>
        <button onClick={exportCsv} disabled={busy || !data} className="text-[11.5px] font-semibold px-2.5 py-1.5 rounded-lg border border-bg-border inline-flex items-center gap-1.5 disabled:opacity-50">
          <Download size={13} /> CSV
        </button>
      </div>
      <p className="text-[11.5px] text-gray-600">Exam Passes only · student gets {data ? rs(data.discountRupees) : "₹50"} off · commission becomes payable {data?.holdDays ?? 7} days after payment · refunds and lost chargebacks cancel it. Creators must be 18+ and follow docs/AFFILIATE_TERMS.md.</p>
      {error && <p className="text-xs text-tone-warn" role="alert">{error}</p>}

      <form onSubmit={create} className="grid gap-2 sm:grid-cols-5 items-end" aria-label="Add a creator">
        <input className={input} placeholder="Creator name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Creator name" required />
        <input className={`${input} uppercase tracking-wider`} placeholder="CODE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16) })} aria-label="Code" required />
        <input className={input} type="number" min={1} max={40} value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} aria-label="Commission percent" />
        <input className={input} placeholder="Creator's email + UPI (private)" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} aria-label="Contact" />
        <button disabled={busy || !form.adultConfirmed} className="min-h-[36px] rounded-lg bg-violet-600 text-white text-[12px] font-semibold disabled:opacity-50">Add creator</button>
        <label className="sm:col-span-5 flex items-center gap-2 text-[11.5px] text-gray-600">
          <input type="checkbox" checked={form.adultConfirmed} onChange={(e) => setForm({ ...form, adultConfirmed: e.target.checked })} />
          I checked this creator is 18+ and agreed to the affiliate terms (#ad label, no rank promises, no student data).
        </label>
      </form>

      {!data ? <PageLoader size="sm" /> : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr className="text-gray-600 text-[11px] text-left">
                <th className="font-medium py-1.5 pr-3">Creator</th><th className="font-medium pr-3">Code</th><th className="font-medium pr-3">%</th>
                <th className="font-medium pr-3">Sales</th><th className="font-medium pr-3">Refunds</th><th className="font-medium pr-3">Paid by students</th>
                <th className="font-medium pr-3">Pending</th><th className="font-medium pr-3">Payable</th><th className="font-medium pr-3">Paid out</th><th className="font-medium pr-3">Active</th>
              </tr></thead>
              <tbody>
                {data.affiliates.length === 0 && <tr><td colSpan={10} className="py-2 text-gray-600">No creators yet.</td></tr>}
                {data.affiliates.map((a) => (
                  <tr key={a.id} className="border-t border-bg-border">
                    <td className="py-1.5 pr-3">{a.name}</td><td className="pr-3 tabular-nums font-semibold">{a.code}</td><td className="pr-3">{a.percent}</td>
                    <td className="pr-3">{a.sales}</td><td className="pr-3">{a.refunds}</td><td className="pr-3">{rs(a.paidRupees)}</td>
                    <td className="pr-3">{rs(a.commission.pending + a.commission.onHold)}</td>
                    <td className="pr-3 font-semibold">{rs(a.commission.payable)}</td>
                    <td className="pr-3">{rs(a.commission.paid)}{a.commission.clawback ? <span className="block text-[10.5px] text-tone-warn">recover {rs(a.commission.clawback)}</span> : null}</td>
                    <td className="pr-3">
                      <input type="checkbox" checked={a.active} disabled={busy} aria-label={`${a.code} active`}
                        onChange={(e) => run(() => adminAffiliateApi.update(a.id, { active: e.target.checked }))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-[12px] font-semibold">Sales</p>
              <button disabled={busy || picked.size === 0} onClick={() => run(async () => { await adminAffiliateApi.markPaid([...picked]); setPicked(new Set()); })}
                className="text-[11.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white disabled:opacity-50">
                Mark {picked.size || ""} paid
              </button>
            </div>
            {data.sales.length === 0 ? <p className="text-[12px] text-gray-600">No sales with a creator code yet.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead><tr className="text-gray-600 text-[11px] text-left">
                    <th className="py-1.5 pr-2"><span className="sr-only">Pick</span></th><th className="font-medium pr-3">Date</th><th className="font-medium pr-3">Code</th>
                    <th className="font-medium pr-3">Plan</th><th className="font-medium pr-3">Paid</th><th className="font-medium pr-3">Commission</th><th className="font-medium pr-3">Status</th>
                  </tr></thead>
                  <tbody>
                    {data.sales.map((s) => (
                      <tr key={s.paymentId} className="border-t border-bg-border">
                        <td className="py-1.5 pr-2">
                          {s.state === "payable" && (
                            <input type="checkbox" aria-label={`Pick ${s.orderId}`} checked={picked.has(s.paymentId)}
                              onChange={(e) => setPicked((p) => { const n = new Set(p); if (e.target.checked) n.add(s.paymentId); else n.delete(s.paymentId); return n; })} />
                          )}
                        </td>
                        <td className="pr-3">{dt(s.at)}</td><td className="pr-3">{s.code}</td><td className="pr-3">{s.planId}</td>
                        <td className="pr-3">{rs(s.paidRupees)}</td><td className="pr-3">{rs(s.commissionRupees)}</td>
                        <td className="pr-3">{s.state}{s.state === "pending" && s.payableAt ? <span className="text-gray-600"> · from {dt(s.payableAt)}</span> : null}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {payable.length > 0 && <p className="text-[11px] text-gray-600 mt-1">{payable.length} payable sale(s). Pay the creator by UPI/NEFT, then mark them paid here.</p>}
          </div>
        </>
      )}
    </section>
  );
}
