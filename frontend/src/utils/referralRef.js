// Invite / creator code from a /r/CODE link or ?ref=CODE (e.g. the QR on a
// shared score card). Kept 30 days in localStorage + a first-party cookie;
// the first code wins (same as utm tracking). Sign-up sends it.
const KEY = "jn_ref";
const DAYS = 30;
const CODE = /^[A-Z0-9]{4,16}$/;

export function saveRef(raw) {
  const code = String(raw ?? "").trim().toUpperCase();
  if (!CODE.test(code)) return null;
  try {
    const old = readRef();
    if (old) return old;
    localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
  } catch { /* storage blocked: the cookie still works */ }
  try {
    document.cookie = `${KEY}=${code}; Max-Age=${DAYS * 86400}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  } catch { /* ignore */ }
  return code;
}

export function readRef() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && CODE.test(s.code) && Date.now() - s.at < DAYS * 864e5) return s.code;
  } catch { /* fall through to the cookie */ }
  try {
    const m = document.cookie.match(/(?:^|;\s*)jn_ref=([A-Z0-9]{4,16})/);
    return m ? m[1] : null;
  } catch { return null; }
}

/** Picks ?ref=CODE up from any landing URL. */
export function captureRef(search = window.location.search) {
  try {
    const v = new URLSearchParams(search).get("ref");
    if (v) saveRef(v);
  } catch { /* ignore */ }
}
