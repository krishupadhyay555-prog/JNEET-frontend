// ============================================================
//  JNEET+ AI — services/inboundMail.js
//  ImprovMX forwards mail for support@ / privacy@ to the founder's Gmail AND
//  (as a webhook) here. We send ONE friendly branded auto-reply per sender per
//  day, from the address they wrote to. Never to bots, lists, bounces or loops.
// ============================================================
import InboundAck from "../models/InboundAck.js";
import { sendInboundAutoReply } from "./emailService.js";

const DOMAIN = "jneetai.com";
const ALIASES = new Set(["support", "privacy"]);
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i;
const NO_REPLY_LOCAL = /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|bounce[s]?|notifications?|alerts?|automated|daemon)([+._-]|$)/i;

const headerOf = (p, name) => {
  const h = p?.headers ?? {};
  const key = Object.keys(h).find((k) => k.toLowerCase() === name.toLowerCase());
  const v = key ? h[key] : undefined;
  return Array.isArray(v) ? String(v[0] ?? "") : String(v ?? "");
};

/** Which of our aliases the mail was sent to ("support" | "privacy" | null). */
export function aliasOf(payload) {
  for (const t of payload?.to ?? []) {
    const [local, domain] = String(t?.email ?? "").toLowerCase().split("@");
    if (domain === DOMAIN && ALIASES.has(local)) return local;
  }
  return null;
}

/** Returns the sender to reply to, or null with a reason when we must stay quiet. */
export function replyTarget(payload) {
  const email = String(payload?.from?.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { skip: "no sender" };
  const [local, domain] = email.split("@");
  if (domain === DOMAIN || domain.endsWith(`.${DOMAIN}`)) return { skip: "own domain" };
  if (NO_REPLY_LOCAL.test(local)) return { skip: "no-reply sender" };
  const auto = headerOf(payload, "Auto-Submitted").toLowerCase();
  if (auto && auto !== "no") return { skip: "auto-submitted" };
  if (/bulk|list|junk|auto_reply/i.test(headerOf(payload, "Precedence"))) return { skip: "bulk" };
  if (headerOf(payload, "List-Id") || headerOf(payload, "List-Unsubscribe")) return { skip: "mailing list" };
  if (headerOf(payload, "X-Autoreply") || headerOf(payload, "X-Autorespond")) return { skip: "auto-reply" };
  const rp = String(payload?.["return-path"]?.email ?? "").trim();
  if (payload?.["return-path"] && (!rp || rp === "<>")) return { skip: "bounce" };
  const alias = aliasOf(payload);
  if (!alias) return { skip: "not our alias" };
  return { email, name: String(payload?.from?.name ?? "").slice(0, 80), alias };
}

export async function handleInbound(payload) {
  const t = replyTarget(payload);
  if (t.skip) return { replied: false, reason: t.skip };
  try { await InboundAck.create({ _id: t.email }); }
  catch (err) { if (err?.code === 11000) return { replied: false, reason: "already replied today" }; throw err; }
  try {
    await sendInboundAutoReply(t.email, {
      name: t.name, alias: t.alias,
      subject: String(payload?.subject ?? "").slice(0, 150),
      messageId: String(payload?.["message-id"] ?? "").slice(0, 300),
    });
    return { replied: true };
  } catch (err) {
    await InboundAck.deleteOne({ _id: t.email }); // let a later mail try again
    throw err;
  }
}
