// "Share score" → a 1080×1350 PNG made on this phone (canvas). Web Share
// on phones; otherwise download + WhatsApp link. First name is optional
// (off by default for students under 18); never email, phone or full name.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Share2, Download, MessageCircle, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import { referralApi } from "../../api/referralApi.js";
import { drawScoreCard, shareUrl, safeFirstName } from "../../utils/scoreCard.js";
import { Spinner } from "../ui/Spinner.jsx";

export function ShareScoreButton({ card, className = "" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={`min-h-[44px] px-4 rounded-xl border border-bg-border text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-violet-600/40 ${className}`}>
        <Share2 size={14} /> Share score
      </button>
      {open && <ShareSheet card={card} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShareSheet({ card, onClose }) {
  const { user, isLoggedIn } = useAuth();
  const minor = user?.consent?.ageGroup === "minor";
  const first = safeFirstName(user?.name);
  const [showName, setShowName] = useState(Boolean(first) && !minor);
  const [code, setCode] = useState(null);
  const [img, setImg] = useState(null);        // { blob, url, key }
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    let off = false;
    referralApi.me().then(({ data }) => { if (!off) setCode(data.code); }).catch(() => {});
    return () => { off = true; };
  }, [isLoggedIn]);

  const drawKey = `${showName}|${code ?? ""}`;
  const busy = img?.key !== drawKey;
  useEffect(() => {
    let off = false;
    drawScoreCard({ ...card, name: showName ? first : "", code })
      .then((blob) => { if (!off) setImg((old) => { if (old) URL.revokeObjectURL(old.url); return { blob, url: URL.createObjectURL(blob), key: drawKey }; }); })
      .catch(() => { if (!off) toast.error("Couldn't make the image. Please try again."); });
    return () => { off = true; };
  }, [card, showName, first, code, drawKey]);
  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const link = shareUrl(code);
  const exam = card.exam === "JEE" ? "JEE Main" : "NEET";
  const text = `I scored ${card.marks}/${card.maxMarks} in a ${exam} ${card.label.toLowerCase()} on JNEET+ AI. Try a free mock:`;
  const file = useMemo(() => (img ? new File([img.blob], "jneet-score.png", { type: "image/png" }) : null), [img]);
  const canShareFile = Boolean(file && navigator.canShare?.({ files: [file] }));

  const share = useCallback(async () => {
    try {
      await navigator.share({ files: [file], text: `${text} ${link}` });
    } catch (err) {
      if (err?.name !== "AbortError") toast.error("Sharing didn't work here. Download the image instead.");
    }
  }, [file, text, link]);

  const download = () => {
    const a = document.createElement("a");
    a.href = img.url; a.download = "jneet-score.png";
    document.body.appendChild(a); a.click(); a.remove();
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:px-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="share-title"
        className="w-full sm:max-w-md max-h-[94dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-bg-border bg-bg-surface shadow-card p-5 animate-scale-in">
        <div className="flex items-center justify-between mb-3">
          <h2 id="share-title" className="text-base font-bold text-fg-primary">Share your score</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="tap-target p-1.5 rounded-lg text-gray-600 hover:text-fg-primary"><X size={16} /></button>
        </div>

        <div className="relative mx-auto w-full max-w-[300px] aspect-[4/5] rounded-xl overflow-hidden border border-bg-border bg-[#0F1216]">
          {img && <img src={img.url} alt={`Score card: ${card.marks} out of ${card.maxMarks}`} className="w-full h-full object-contain" />}
          {busy && <div className="absolute inset-0 flex items-center justify-center bg-black/30"><Spinner size={18} /></div>}
        </div>

        {first && (
          <label className="mt-4 flex items-center justify-between gap-3 min-h-[44px] text-sm cursor-pointer">
            <span>
              Show my first name
              {minor && <span className="block text-[11px] text-gray-600">Off by default for students under 18.</span>}
            </span>
            <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="w-5 h-5 accent-violet-600" />
          </label>
        )}
        <p className="text-[11px] text-gray-600 mt-1">The card never shows your email, phone or full name.</p>

        <div className="mt-4 grid gap-2">
          {canShareFile ? (
            <button type="button" onClick={share} disabled={!img}
              className="min-h-[48px] rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
              <Share2 size={16} /> Share image
            </button>
          ) : null}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={download} disabled={!img}
              className="min-h-[44px] rounded-xl border border-bg-border text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60">
              <Download size={14} /> Download
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`} target="_blank" rel="noopener noreferrer"
              className="min-h-[44px] rounded-xl bg-[#128C4B] hover:bg-[#0f7a41] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
              <MessageCircle size={14} /> WhatsApp
            </a>
          </div>
          {!canShareFile && <p className="text-[11px] text-gray-600">On a computer: download the image, then attach it in WhatsApp.</p>}
        </div>
      </div>
    </div>,
    document.body
  );
}
