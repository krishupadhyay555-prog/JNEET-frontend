// ============================================================
//  JNEET+ AI — utils/scoreCard.js
//  Share score card: a 1080×1350 PNG drawn in the browser (canvas,
//  no paid API). Shows only real numbers from the result: score,
//  All-India rank / percentile when there is one, exam, strongest
//  chapter, optional first name, logo and a QR to the Free Mock.
//  Never an email, phone or full name.
// ============================================================
import { SITE } from "./site.js";

export const CARD_W = 1080;
export const CARD_H = 1350;

const C = {
  bg: "#0F1216", panel: "#171B21", line: "#262C35", text: "#F4F5F7", muted: "#9AA3AF", accent: "#14B8A6", accentSoft: "#0D9488",
};
const FONT = "Inter, 'Segoe UI', Roboto, system-ui, -apple-system, sans-serif";

/** QR target: the Free Mock, with the sharer's invite code if they have one. */
export function shareUrl(code) {
  const q = new URLSearchParams();
  if (code) q.set("ref", code);
  q.set("utm_source", "share");
  q.set("utm_medium", "card");
  return `${SITE}/free-mock?${q.toString()}`;
}

/** Strongest chapter of a scored attempt: most right answers (≥ 2), fewest wrong. */
export function topChapterOf(questions) {
  const by = new Map();
  for (const q of questions ?? []) {
    const c = by.get(q.chapter) ?? { chapter: q.chapter, right: 0, wrong: 0 };
    const answered = q.selectedIndex !== null && q.selectedIndex !== undefined;
    if (answered && q.selectedIndex === q.correctIndex) c.right += 1;
    else if (answered) c.wrong += 1;
    by.set(q.chapter, c);
  }
  const best = [...by.values()].filter((c) => c.chapter && c.right >= 2)
    .sort((a, b) => b.right - a.right || a.wrong - b.wrong || a.chapter.localeCompare(b.chapter))[0];
  return best ? best.chapter : null;
}

/** Card data for a scored test attempt (null if it has no marks). */
export function cardFromAttempt(a) {
  if (!a || a.mode !== "test" || a.status !== "submitted" || !Number.isFinite(a.marksObtained) || !a.maxMarks) return null;
  const label = a.allIndiaMockId ? "All-India Mock" : a.subject === "All Subjects" ? (/free/i.test(a.chapter) ? "Free Quick Mock" : "Full mock test") : `${a.chapter} test`;
  return { exam: a.examMode, label, marks: a.marksObtained, maxMarks: a.maxMarks, topChapter: topChapterOf(a.questions), date: a.submittedAt };
}

/** First name only, letters only, max 20 chars ("" when unknown). */
export function safeFirstName(name) {
  const f = String(name ?? "").trim().split(/\s+/)[0] ?? "";
  return f.replace(/[^\p{L}\p{M}'-]/gu, "").slice(0, 20);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx, text, maxW, size, weight = 600) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (ctx.measureText(text).width > maxW && s > 18);
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function drawQr(ctx, url, x, y, size) {
  const { default: QRCode } = await import("qrcode");
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const quiet = 3;
  const cell = Math.floor(size / (n + quiet * 2));
  const real = cell * (n + quiet * 2);
  const ox = x + Math.floor((size - real) / 2);
  const oy = y + Math.floor((size - real) / 2);
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, x, y, size, size, 24); ctx.fill();
  ctx.fillStyle = "#0F1216";
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (qr.modules.data[r * n + c]) ctx.fillRect(ox + (c + quiet) * cell, oy + (r + quiet) * cell, cell, cell);
    }
  }
}

/**
 * card: { exam: "NEET"|"JEE", label, marks, maxMarks, rank?, participants?,
 *         percentile?, topChapter?, name?, date?, code? }
 * Returns a PNG Blob.
 */
export async function drawScoreCard(card, canvas = document.createElement("canvas")) {
  canvas.width = CARD_W; canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  try { await document.fonts?.ready; } catch { /* system font */ }

  // Background + soft accent glow
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(900, 120, 40, 900, 120, 700);
  glow.addColorStop(0, "rgba(20,184,166,0.22)"); glow.addColorStop(1, "rgba(20,184,166,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Header: logo + wordmark, exam pill
  const logo = await loadImage("/icon-512.png");
  if (logo) { ctx.save(); roundRect(ctx, 80, 80, 96, 96, 22); ctx.clip(); ctx.drawImage(logo, 80, 80, 96, 96); ctx.restore(); }
  ctx.fillStyle = C.text; ctx.font = `700 46px ${FONT}`; ctx.textBaseline = "middle";
  ctx.fillText("JNEET", 200, 128);
  const jw = ctx.measureText("JNEET").width;
  ctx.fillStyle = C.accent; ctx.fillText("+", 200 + jw, 128);
  ctx.fillStyle = C.text; ctx.fillText(" AI", 200 + jw + ctx.measureText("+").width, 128);

  const examLabel = card.exam === "JEE" ? "JEE Main" : "NEET UG";
  ctx.font = `600 30px ${FONT}`;
  const pw = ctx.measureText(examLabel).width + 56;
  ctx.fillStyle = C.panel; roundRect(ctx, CARD_W - 80 - pw, 98, pw, 60, 30); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = C.text; ctx.fillText(examLabel, CARD_W - 80 - pw + 28, 129);

  // Test label + score
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.muted;
  ctx.fillText(fitText(ctx, card.label, CARD_W - 160, 34, 500), 80, 280);
  const score = String(card.marks);
  ctx.font = `800 200px ${FONT}`;
  ctx.fillStyle = C.text; ctx.fillText(score, 72, 470);
  const sw = ctx.measureText(score).width;
  ctx.font = `600 72px ${FONT}`; ctx.fillStyle = C.muted;
  ctx.fillText(` / ${card.maxMarks}`, 72 + sw, 470);
  ctx.font = `500 32px ${FONT}`; ctx.fillText("marks · NTA marking +4 / −1", 80, 530);

  // Stats row (only what we really have)
  const stats = [];
  if (Number.isFinite(card.rank)) stats.push(["All-India rank", `#${card.rank.toLocaleString("en-IN")}`, Number.isFinite(card.participants) ? `of ${card.participants.toLocaleString("en-IN")}` : ""]);
  if (Number.isFinite(card.percentile)) stats.push(["Percentile", String(card.percentile), ""]);
  if (card.topChapter) stats.push(["Strongest chapter", card.topChapter, ""]);
  let y = 590;
  for (const [k, v, sub] of stats) {
    ctx.fillStyle = C.panel; roundRect(ctx, 80, y, CARD_W - 160, 120, 26); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.muted; ctx.font = `500 28px ${FONT}`; ctx.fillText(k, 116, y + 46);
    ctx.fillStyle = C.text;
    const value = fitText(ctx, v, CARD_W - 232 - (sub ? 200 : 0), 44, 700);
    ctx.fillText(value, 116, y + 96);
    if (sub) { const vw = ctx.measureText(value).width; ctx.fillStyle = C.muted; ctx.font = `500 30px ${FONT}`; ctx.fillText(` ${sub}`, 116 + vw, y + 96); }
    y += 134;
  }

  // Name (optional, first name only) + date
  const name = safeFirstName(card.name);
  ctx.fillStyle = C.muted; ctx.font = `500 30px ${FONT}`;
  const foot = [name ? `By ${name}` : null, card.date ? new Date(card.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : null].filter(Boolean).join(" · ");
  if (foot) ctx.fillText(fitText(ctx, foot, CARD_W - 160 - 270, 30, 500), 80, 1060);

  // QR + call to action
  await drawQr(ctx, shareUrl(card.code), CARD_W - 80 - 230, CARD_H - 80 - 230, 230);
  ctx.fillStyle = C.text; ctx.font = `700 40px ${FONT}`; ctx.fillText("Take a free mock test", 80, CARD_H - 210);
  ctx.fillStyle = C.accent; ctx.font = `600 32px ${FONT}`; ctx.fillText("jneetai.com/free-mock", 80, CARD_H - 160);
  ctx.fillStyle = C.muted; ctx.font = `400 22px ${FONT}`;
  ctx.fillText("Practice test on JNEET+ AI · not an NTA result", 80, CARD_H - 104);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG failed"))), "image/png"));
}
