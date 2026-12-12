// Thin bar on every page while the founder previews a plan, so it's never
// mistaken for a real plan. "End" turns the preview off at once.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { adminAccessApi } from "../../api/adminAccessApi.js";

const NAMES = { free: "Free", pro: "Pro", elite: "Elite", pass: "Exam Pass" };

export function AdminPreviewBanner() {
  const { user, refreshUser } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user?.preview) return null;
  const ends = user.previewEndsAt ? new Date(user.previewEndsAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) : null;
  const stop = async () => { setBusy(true); try { await adminAccessApi.preview("off"); } finally { await refreshUser(); setBusy(false); } };
  return (
    <div role="status" className="sticky top-0 z-[60] flex items-center justify-center gap-3 px-3 py-1.5 text-xs font-semibold bg-amber-400 text-black">
      <span>Admin preview: {NAMES[user.preview]}{ends ? ` · ends ${ends} IST` : ""} · not a real plan</span>
      <Link to="/admin/access" className="underline min-h-[32px] inline-flex items-center">Manage</Link>
      <button type="button" disabled={busy} onClick={stop} className="underline min-h-[32px]">End</button>
    </div>
  );
}
