// ============================================================
//  JNEET+ AI — components/ui/ConnectionStatus.jsx
//  App-wide network notices, like ChatGPT/Claude:
//   • offline  → a slim banner at the top until the internet is back
//   • back     → "Back online" toast
//   • slow     → one "taking longer than usual" toast (axiosInstance
//                fires `jneet:slow` when a request runs > 7 s), at most
//                once a minute
//  Nothing here blocks the page — the student can keep reading.
// ============================================================
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { WifiOff } from "lucide-react";

const SLOW_GAP_MS = 60_000;

export default function ConnectionStatus() {
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && navigator.onLine === false);
  const wasOffline = useRef(offline);
  const lastSlow = useRef(0);

  useEffect(() => {
    const goOffline = () => { wasOffline.current = true; setOffline(true); toast.dismiss("net-slow"); };
    const goOnline = () => {
      setOffline(false);
      if (wasOffline.current) toast.success("Back online", { id: "net-online", duration: 2500 });
      wasOffline.current = false;
    };
    const slow = () => {
      if (!navigator.onLine) return;                       // the offline banner already says it
      const now = Date.now();
      if (now - lastSlow.current < SLOW_GAP_MS) return;
      lastSlow.current = now;
      toast("This is taking longer than usual — your internet may be slow. Still trying…", { id: "net-slow", duration: 5000, icon: "⏳" });
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    window.addEventListener("jneet:slow", slow);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("jneet:slow", slow);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" aria-live="polite"
      className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-gray-900 shadow-md">
        <WifiOff size={14} aria-hidden="true" />
        <span>You&apos;re offline. Check your internet — we&apos;ll reconnect automatically.</span>
      </div>
    </div>
  );
}
