// Creator code at checkout (Exam Passes only, ₹50 off). The server checks
// the code again and decides the price; this only previews it.
import { useEffect, useState } from "react";
import { Tag, X } from "lucide-react";
import { referralApi } from "../../api/referralApi.js";
import { readRef } from "../../utils/referralRef.js";

export function CreatorCodeField({ onChange, initial = null, light = false }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState({ status: "idle" });   // idle | checking | ok | bad

  const check = async (raw) => {
    const code = String(raw ?? "").trim().toUpperCase();
    if (!code) return;
    setState({ status: "checking" });
    try {
      const { data } = await referralApi.lookup(code);
      if (data.kind === "affiliate") { setState({ status: "ok", code: data.code, discount: data.discount }); onChange({ code: data.code, discount: data.discount }); return; }
      setState({ status: "bad", message: "That's a friend invite code — it gives free Pro days after sign-up, not a discount." });
    } catch (err) {
      setState({ status: "bad", message: err.response?.status === 429 ? "Too many tries. Please wait a minute." : "That code isn't valid." });
    }
    onChange(null);
  };

  // A creator link the student (or parent) came from fills it in.
  useEffect(() => {
    const start = initial ?? readRef();
    if (!start) return;
    setValue(start);
    referralApi.lookup(start).then(({ data }) => {
      if (data.kind === "affiliate") { setState({ status: "ok", code: data.code, discount: data.discount }); onChange({ code: data.code, discount: data.discount }); }
      else setValue("");
    }).catch(() => setValue(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const border = light ? "border-[#E2DED6]" : "border-bg-border";
  if (state.status === "ok") {
    return (
      <div className={`flex items-center gap-2 rounded-xl border ${light ? "border-[#0D9488]/40 bg-[#F0FDFA]" : "border-teal-600/40 bg-teal-600/10"} px-3 py-2 text-xs`} role="status">
        <Tag size={13} className="text-teal-600 shrink-0" />
        <span className="flex-1"><b>{state.code}</b> applied — ₹{state.discount / 100} off an Exam Pass</span>
        <button type="button" aria-label="Remove code" onClick={() => { setState({ status: "idle" }); setValue(""); onChange(null); }}
          className="tap-target p-1 rounded-lg opacity-70 hover:opacity-100"><X size={14} /></button>
      </div>
    );
  }
  return (
    <div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="creator-code">Creator code</label>
        <input id="creator-code" value={value} onChange={(e) => setValue(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); check(value); } }}
          placeholder="Creator code (optional)" autoCapitalize="characters" spellCheck={false}
          className={`flex-1 min-w-0 min-h-[44px] rounded-xl border ${border} bg-transparent px-3 text-base sm:text-sm tracking-wider`} />
        <button type="button" onClick={() => check(value)} disabled={!value || state.status === "checking"}
          className={`min-h-[44px] px-4 rounded-xl border ${border} text-xs font-semibold disabled:opacity-50`}>
          {state.status === "checking" ? "Checking…" : "Apply"}
        </button>
      </div>
      {state.status === "bad" && <p className="text-[11px] text-red-500 mt-1" role="alert">{state.message}</p>}
    </div>
  );
}
