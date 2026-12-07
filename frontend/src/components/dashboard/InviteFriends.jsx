// "Invite friends" card on the dashboard (D21 referral).
// A friend counts after they verify their email and finish one test.
import { useEffect, useState } from "react";
import { Users, Copy, Check, MessageCircle, Send, ChevronDown } from "lucide-react";
import { referralApi } from "../../api/referralApi.js";
import { useCopy } from "../../hooks/useCopy.js";
import { SITE } from "../../utils/site.js";

const STATUS_TONE = {
  counted: "text-emerald-600 dark:text-emerald-400",
  pending: "text-gray-600",
  flagged: "text-amber-600",
};

export function InviteFriends({ examMode }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, copy] = useCopy();

  useEffect(() => {
    let off = false;
    referralApi.me().then(({ data: d }) => { if (!off) setData(d); }).catch(() => { if (!off) setFailed(true); });
    return () => { off = true; };
  }, []);

  if (failed) return null;
  if (!data) {
    return <div className="bg-bg-card border border-bg-border rounded-2xl p-4 h-[148px] animate-pulse" aria-busy="true" aria-label="Loading invite card" />;
  }

  const link = `${SITE}/r/${data.code}`;
  const exam = examMode === "JEE" ? "JEE Main" : "NEET";
  const text = `I'm preparing for ${exam} on JNEET+ AI — mock tests, PYQs and an AI mentor. Join with my link and get ${data.rules.friendDays} days of Pro free:`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`;
  const tg = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
  const left = data.perReward - data.progress;

  return (
    <section className="bg-bg-card border border-bg-border rounded-2xl p-4 animate-fade-up" aria-labelledby="invite-title">
      <div className="flex items-center gap-2 mb-1">
        <Users size={14} className="text-violet-500" />
        <h2 id="invite-title" className="text-xs font-semibold text-fg-primary">Invite friends</h2>
        <span className="ml-auto text-[10px] text-gray-600 tabular-nums">{data.counted} counted</span>
      </div>
      <p className="text-[11px] text-gray-600 leading-relaxed mb-3">
        Each friend gets {data.rules.friendDays} days of Pro. You get 1 month of Pro for every {data.perReward} friends who verify their email and finish one test (at least 5 questions answered).
      </p>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 min-w-0 bg-bg-panel border border-bg-border rounded-xl px-3 py-2">
          <p className="text-[10px] text-gray-600">Your code</p>
          <p className="text-sm font-bold tracking-wider text-fg-primary tabular-nums">{data.code}</p>
        </div>
        <button type="button" onClick={() => copy(link)} aria-label="Copy invite link"
          className="min-h-[44px] px-3 rounded-xl border border-bg-border text-xs font-semibold inline-flex items-center gap-1.5 hover:border-violet-600/40">
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <a href={wa} target="_blank" rel="noopener noreferrer"
          className="min-h-[44px] rounded-xl bg-[#128C4B] hover:bg-[#0f7a41] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
          <MessageCircle size={14} /> WhatsApp
        </a>
        <a href={tg} target="_blank" rel="noopener noreferrer"
          className="min-h-[44px] rounded-xl bg-[#1E88C7] hover:bg-[#1877b0] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
          <Send size={14} /> Telegram
        </a>
      </div>

      <div className="mb-1" aria-label={`${data.progress} of ${data.perReward} friends towards your next free month`}>
        <div className="flex justify-between text-[11px] mb-1">
          <span className="text-fg-primary font-semibold tabular-nums">{data.progress}/{data.perReward} friends</span>
          <span className="text-gray-600">
            {data.capReached ? "Yearly limit of 6 free months reached" : `${left} more for 1 month of Pro`}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-bg-border overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={data.perReward} aria-valuenow={data.progress}>
          <div className="h-full bg-violet-600 rounded-full transition-all duration-500" style={{ width: `${(data.progress / data.perReward) * 100}%` }} />
        </div>
        {data.monthsEarned > 0 && <p className="text-[10px] text-gray-600 mt-1.5">Free months earned so far: {data.monthsEarned}</p>}
      </div>

      {data.history.length > 0 && (
        <div className="mt-2 border-t border-bg-border pt-2">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
            className="w-full min-h-[40px] flex items-center justify-between text-[11px] font-semibold text-gray-600 hover:text-fg-primary">
            Friends who joined ({data.history.length})
            <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <ul className="space-y-1.5 pb-1">
              {data.history.map((h, i) => (
                <li key={`${h.name}-${i}`} className="flex items-center justify-between text-[11px]">
                  <span className="text-fg-primary">{h.name}</span>
                  <span className={STATUS_TONE[h.status] ?? "text-gray-600"}>{h.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
