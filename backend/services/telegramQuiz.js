// ============================================================
//  JNEET+ AI — services/telegramQuiz.js
//  Telegram channel quiz bot. Posts original MCQs from OUR question bank
//  (never PYQs — those live in content/pyq, not in Question) as Telegram
//  quiz polls, with a link back to jneetai.com.
//
//  Env (Render only — never in chat or git):
//    TELEGRAM_BOT_TOKEN     bot token from @BotFather
//    TELEGRAM_CHANNEL_ID    @channelusername (bot must be a channel admin)
//    TELEGRAM_QUIZ_ENABLED  "true" to switch on
//    TELEGRAM_QUIZ_SLOTS    IST hours to post, default "8,11,14,17,20,22"
//    TELEGRAM_BACKFILL      how many to post the first time, default 50
// ============================================================
import Question from "../models/Question.js";
import TelegramPost from "../models/TelegramPost.js";

const API = "https://api.telegram.org";
const SITE = "https://jneetai.com/?utm_source=tg_channel&utm_campaign=dec_launch";
const IST_MS = 5.5 * 3600 * 1000;
const GAP_MS = 3500; // stay well under Telegram's ~20 posts/minute per channel

const cfg = () => ({
  token: process.env.TELEGRAM_BOT_TOKEN || "",
  chat: process.env.TELEGRAM_CHANNEL_ID || "",
  on: process.env.TELEGRAM_QUIZ_ENABLED === "true",
  slots: (process.env.TELEGRAM_QUIZ_SLOTS || "8,11,14,17,20,22").split(",").map((h) => Number(h.trim())).filter((h) => h >= 0 && h < 24),
  backfill: Math.min(100, Math.max(0, Number(process.env.TELEGRAM_BACKFILL ?? 50) || 0)),
});
export const telegramEnabled = () => { const c = cfg(); return c.on && Boolean(c.token) && Boolean(c.chat); };

const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).trimEnd()}…`);

/** Telegram quiz limits: question ≤300, 4 options ≤100 each, explanation ≤200; plain text only. */
export function fitsTelegram(q) {
  if (!q || (q.type ?? "mcq") !== "mcq" || q.imageUrl) return false;
  const opts = q.options ?? [];
  if (opts.length !== 4 || new Set(opts.map((o) => o.trim())).size !== 4) return false;
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) return false;
  const all = [q.questionText, ...opts].join(" ");
  if (/[$\\]|<[a-z]/i.test(all)) return false;          // LaTeX / HTML would show raw
  return q.questionText.length <= 270 && opts.every((o) => o.trim().length > 0 && o.length <= 100);
}

export function toPoll(q) {
  const tag = `[${q.examMode} · ${q.subject}]`;
  const tail = " Practice free: jneetai.com";
  const why = (q.explanation || "").replace(/\s+/g, " ").trim();
  return {
    question: cut(`${tag} ${q.questionText}`, 300),
    options: q.options.map((o) => ({ text: o.trim() })),
    type: "quiz",
    correct_option_id: q.correctIndex,
    is_anonymous: true,
    explanation: why ? `${cut(why, 200 - tail.length)}${tail}` : tail.trim(),
  };
}

async function call(method, body) {
  const { token } = cfg();
  const res = await fetch(`${API}/bot${token}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000), // never hang the job
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    if (data.parameters?.retry_after) await new Promise((r) => setTimeout(r, (data.parameters.retry_after + 1) * 1000));
    throw new Error(`telegram ${method}: ${data.description || res.status}`); // never log the token
  }
  return data.result;
}

/** Pick n unposted questions, mixing NEET/JEE and subjects. */
export async function pickQuestions(n) {
  const posted = (await TelegramPost.find({ kind: "quiz" }, { questionId: 1 }).lean()).map((p) => p.questionId);
  const pool = await Question.aggregate([
    { $match: { type: { $ne: "fill_blank" }, level: { $ne: "advanced" }, imageUrl: { $in: [null, ""] }, _id: { $nin: posted } } },
    { $sample: { size: Math.max(n * 4, 20) } },
  ]);
  const ok = pool.filter(fitsTelegram);
  // Round-robin by exam+subject so the feed never looks one-sided.
  const groups = new Map();
  for (const q of ok) { const k = `${q.examMode}|${q.subject}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
  const out = []; const lists = [...groups.values()];
  while (out.length < n && lists.some((l) => l.length)) for (const l of lists) if (l.length && out.length < n) out.push(l.shift());
  return out;
}

async function postOne(q) {
  // Claim first so a crash or a second server can never post the same question twice.
  try { await TelegramPost.create({ _id: `q:${q._id}`, kind: "quiz", questionId: q._id }); }
  catch (err) { if (err?.code === 11000) return false; throw err; }
  try {
    const msg = await call("sendPoll", { chat_id: cfg().chat, ...toPoll(q) });
    await TelegramPost.updateOne({ _id: `q:${q._id}` }, { $set: { messageId: msg?.message_id ?? null } });
    return true;
  } catch (err) {
    await TelegramPost.deleteOne({ _id: `q:${q._id}` });
    throw err;
  }
}

async function postInvite() {
  await call("sendMessage", {
    chat_id: cfg().chat,
    text: "📝 Liked today's questions? Take a full NEET/JEE mock free, see your rank and weak chapters, and ask AI your doubts.\n👉 " + SITE,
    disable_web_page_preview: false,
  });
}

/** Claim a one-time key (slot/backfill). Returns false if already taken. */
async function claim(key) {
  try { await TelegramPost.create({ _id: `slot:${key}`, kind: "slot" }); return true; }
  catch (err) { if (err?.code === 11000) return false; throw err; }
}

export async function postBatch(n, { sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const qs = await pickQuestions(n);
  if (!qs.length) console.error("[tg-quiz] no suitable questions found in the bank");
  let posted = 0;
  for (const q of qs) {
    try { if (await postOne(q)) posted += 1; }
    catch (err) { console.error("[tg-quiz]", err.message); }
    if (posted && posted % 25 === 0) await postInvite().catch((e) => console.error("[tg-quiz]", e.message));
    await sleep(GAP_MS);
  }
  return posted;
}

/** One tick: first-ever run posts the backfill; then one quiz per IST slot hour (+ an invite in the evening slot). */
export async function tick(now = new Date(), opts) {
  if (!telegramEnabled()) return 0;
  const c = cfg();
  // Backfill until the channel has c.backfill quizzes (self-heals after a failed first run).
  const have = c.backfill ? await TelegramPost.countDocuments({ kind: "quiz" }) : 0;
  if (have < c.backfill) {
    if (!(await claim(`backfill:${Math.floor(now.getTime() / (10 * 60 * 1000))}`))) return 0;
    console.log(`[tg-quiz] backfill starting: have ${have}, posting ${c.backfill - have}`);
    const n = await postBatch(c.backfill - have, opts);
    console.log(`[tg-quiz] backfill posted ${n} (had ${have})`);
    return n;
  }
  const ist = new Date(now.getTime() + IST_MS);
  const hour = ist.getUTCHours();
  if (!c.slots.includes(hour)) return 0;
  if (!(await claim(`${ist.toISOString().slice(0, 10)}T${hour}`))) return 0;
  const n = await postBatch(1, opts);
  if (n === 0) await TelegramPost.deleteOne({ _id: `slot:${ist.toISOString().slice(0, 10)}T${hour}` });
  if (hour === Math.max(...c.slots)) await postInvite().catch((e) => console.error("[tg-quiz]", e.message));
  return n;
}

/** Startup check: says in the logs exactly what is wrong (token, channel, admin rights). */
export async function selfCheck() {
  try {
    const me = await call("getMe", {});
    const chat = await call("getChat", { chat_id: cfg().chat });
    const member = await call("getChatMember", { chat_id: cfg().chat, user_id: me.id });
    const canPost = member.status === "administrator" && member.can_post_messages !== false;
    console.log(`[tg-quiz] check: bot @${me.username} · channel "${chat.title}" (${chat.type}) · bot is ${member.status}${canPost ? " · can post ✅" : " · CANNOT post ❌ (make it admin with Post Messages)"}`);
    return canPost;
  } catch (err) {
    console.error(`[tg-quiz] check failed: ${err.message} — check TELEGRAM_BOT_TOKEN and TELEGRAM_CHANNEL_ID (e.g. @jneetai)`);
    return false;
  }
}

export function startTelegramQuizJob() {
  if (!telegramEnabled()) {
    if (process.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_QUIZ_ENABLED) console.log("[tg-quiz] off — needs TELEGRAM_QUIZ_ENABLED=true, TELEGRAM_BOT_TOKEN and TELEGRAM_CHANNEL_ID");
    return null;
  }
  const run = () => tick().catch((err) => console.error("[tg-quiz] failed:", err.message));
  selfCheck().then(run).catch((err) => console.error("[tg-quiz] self-check failed:", err.message));
  const timer = setInterval(run, 5 * 60 * 1000);
  timer.unref();
  console.log("[tg-quiz] on");
  return timer;
}
