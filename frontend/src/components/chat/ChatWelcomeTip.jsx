// ============================================================
//  JNEET+ AI — components/chat/ChatWelcomeTip.jsx
//  A small, calm card at the top of the chat — once per account (saved on
//  the server the moment it is shown, so no other device shows it again).
//  A version bump in backend/config/tips.js shows it once more after a big
//  update. Never a modal, never on every open.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { GraduationCap, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

export function ChatWelcomeTip() {
  const { user, markChatTipSeen } = useAuth();
  const [open, setOpen] = useState(() => Boolean(user?.chatTip));
  const saved = useRef(false);

  useEffect(() => {
    if (!open || saved.current) return;
    saved.current = true;
    markChatTipSeen().catch(() => { saved.current = false; });   // offline: try again next open
  }, [open, markChatTipSeen]);

  if (!open) return null;
  return (
    <div className="px-3 sm:px-4 pt-3 shrink-0 animate-fade-in">
      <aside aria-label="Welcome" className="max-w-3xl mx-auto flex items-start gap-3 rounded-2xl border border-bg-border bg-bg-card pl-3 pr-1 py-2.5">
        <div className="w-8 h-8 rounded-xl bg-violet-600/10 flex items-center justify-center shrink-0 mt-0.5">
          <GraduationCap size={16} className="text-violet-500" aria-hidden="true" />
        </div>
        <p className="flex-1 min-w-0 text-[13px] leading-relaxed text-fg-primary py-1">
          I&apos;m your personal mentor — I track your tests, PYQs and mistakes and tell you exactly what to fix next.
          <span className="text-gray-600"> The more you practise, the better my advice gets.</span>
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close tip"
          className="min-w-[44px] min-h-[44px] -my-1.5 flex items-center justify-center rounded-xl text-gray-600 hover:text-fg-primary hover:bg-bg-hover transition shrink-0">
          <X size={16} />
        </button>
      </aside>
    </div>
  );
}
