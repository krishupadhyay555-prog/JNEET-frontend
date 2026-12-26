// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/ai/tts.js
//  "Listen" for AI answers (Elite). Text → speech only when the student
//  taps the button.
//
//  Provider: Sarvam Bulbul V4 Flash (bulbul:v4-flash, REST
//  POST https://api.sarvam.ai/text-to-speech, ₹20 per 10,000 characters,
//  max 2,500 characters per request — checked on docs.sarvam.ai 1 Dec 2026).
//  Key: SARVAM_API_KEY on Render only.
//
//  OpenAI gpt-4o-mini-tts is a FALLBACK ONLY, and only until it shuts down
//  on 6 Jan 2027 (OpenAI deprecations page). After that date the fallback
//  switches itself off; the code is deleted in the follow-up (ROADMAP VOICE-2).
//
//  The mp3 is cached for 3 days by a hash of the text, so replaying the
//  same answer costs nothing. Cost is logged in AiUsage in ₹ per character.
// ─────────────────────────────────────────────────────────────
import crypto from "crypto";
import mongoose from "mongoose";
import { env } from "../../config/env.js";
import AiUsage from "../../models/AiUsage.js";
import { istDayKey } from "./quota.js";
import { aiPaused } from "./budget.js";
import { SARVAM_TTS_INR_PER_10K_CHARS, OPENAI_TTS_USD_PER_MIN } from "./prices.js";

// SARVAM_BASE_URL only for local end-to-end tests (fake server); never set on Render.
export const SARVAM_URL = `${(process.env.SARVAM_BASE_URL || "https://api.sarvam.ai").replace(/\/$/, "")}/text-to-speech`;
export const SARVAM_MODEL = "bulbul:v4-flash";
// One voice for every answer (English, Hindi, Hinglish): an "_enhi_"
// (code-mixed English + Hindi) persona, so mixed sentences stay in one voice.
// Change with SARVAM_TTS_SPEAKER on Render — no deploy needed.
export const SARVAM_SPEAKER_DEFAULT = "ishita_enhi_companion";
export const SARVAM_MAX_CHARS = 2500;     // Sarvam REST limit per request
const CHUNK_CHARS = 2400;                 // stay safely under it
const SARVAM_TIMEOUT_MS = 30_000;         // per request (chunk)

const OPENAI_MODEL = "gpt-4o-mini-tts";
const OPENAI_VOICE = "coral";
// gpt-4o-mini-tts shuts down 6 Jan 2027 → stop calling it from 00:00 IST that day.
export const OPENAI_TTS_SHUTDOWN = new Date("2027-01-05T18:30:00Z");

const MAX_CHARS = 3800;                   // longest text we read aloud
export const MAX_AUDIO_BYTES = 2_500_000; // never cache (or serve) more than 2.5 MB

const ttsSchema = new mongoose.Schema({
  hash: { type: String, required: true, unique: true },
  audio: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now, expires: 3 * 86_400 },   // 3 days: keeps the DB small (Atlas Flex = 5 GB)
});
const TtsAudio = mongoose.models.TtsAudio || mongoose.model("TtsAudio", ttsSchema);

const sarvamSpeaker = () => (process.env.SARVAM_TTS_SPEAKER || "").trim() || SARVAM_SPEAKER_DEFAULT;
// Read live from process.env (validated in config/env.js) so tests can toggle it.
const sarvamKey = () => String(process.env.SARVAM_API_KEY || "").trim();
export const sarvamConfigured = () => Boolean(sarvamKey());
export const openAiFallbackAllowed = (now = new Date()) => Boolean(env.OPENAI_API_KEY) && now < OPENAI_TTS_SHUTDOWN;
/** Voice works if Sarvam is set up, or (until 6 Jan 2027) the OpenAI fallback is. */
export const ttsConfigured = (now = new Date()) => sarvamConfigured() || openAiFallbackAllowed(now);

// ── Text → something that reads well aloud ─────────────────────

const UNITS = [
  // longest first; only replaced right after a number ("9.8 m/s²")
  [/m\s*\/\s*s\s*(?:²|\^\{?2\}?)|m\s*s\s*(?:⁻²|\^\{?-2\}?)/g, "metre per second squared"],
  [/km\s*\/\s*h(?:r)?/g, "kilometre per hour"],
  [/m\s*\/\s*s/g, "metre per second"],
  [/rad\s*\/\s*s/g, "radian per second"],
  [/kg\s*m\s*(?:²|\^\{?2\}?)/g, "kilogram metre squared"],
  [/J\s*\/\s*(?:mol|mole)\s*K/g, "joule per mole kelvin"],
  [/kJ\s*\/\s*mol/g, "kilojoule per mole"],
  [/J\s*\/\s*K/g, "joule per kelvin"],
  [/N\s*\/\s*C/g, "newton per coulomb"],
  [/N\s*\/\s*m/g, "newton per metre"],
  [/V\s*\/\s*m/g, "volt per metre"],
  [/g\s*\/\s*mol/g, "gram per mole"],
  [/mol\s*\/\s*L|mol\s*L\s*(?:⁻¹|\^\{?-1\}?)/g, "mole per litre"],
  [/cm\s*(?:³|\^\{?3\}?)/g, "cubic centimetre"], [/m\s*(?:³|\^\{?3\}?)/g, "cubic metre"],
  [/cm\s*(?:²|\^\{?2\}?)/g, "square centimetre"], [/m\s*(?:²|\^\{?2\}?)/g, "square metre"],
  [/°\s*C/g, "degree Celsius"], [/°/g, "degree"],
  [/kΩ/g, "kilo-ohm"], [/Ω/g, "ohm"],
  [/kWh/g, "kilowatt hour"], [/MeV/g, "mega electron volt"], [/eV/g, "electron volt"],
  [/kHz/g, "kilohertz"], [/MHz/g, "megahertz"], [/Hz/g, "hertz"],
  [/km/g, "kilometre"], [/cm/g, "centimetre"], [/mm/g, "millimetre"], [/nm/g, "nanometre"],
  [/kg/g, "kilogram"], [/mg/g, "milligram"],
  [/kJ/g, "kilojoule"], [/kW/g, "kilowatt"], [/kPa/g, "kilopascal"], [/atm/g, "atmosphere"],
  [/mol/g, "mole"], [/mL/g, "millilitre"],
  [/μF|uF/g, "microfarad"], [/μA/g, "microampere"], [/mA/g, "milliampere"], [/μm/g, "micrometre"],
  [/Pa/g, "pascal"], [/Wb/g, "weber"],
  [/[mM]\b/g, "metre"], [/s\b/g, "second"], [/g\b/g, "gram"], [/N\b/g, "newton"], [/J\b/g, "joule"],
  [/W\b/g, "watt"], [/V\b/g, "volt"], [/A\b/g, "ampere"], [/C\b/g, "coulomb"], [/K\b/g, "kelvin"],
  [/T\b/g, "tesla"], [/F\b/g, "farad"], [/H\b/g, "henry"], [/L\b/g, "litre"],
];

function readUnits(s) {
  // a number, optional space, then a unit (stops at a letter that continues a word)
  return s.replace(/(\d)(\s*)([A-Za-zμΩ°][A-Za-zμΩ°0-9/^{}²³⁻¹\-\s]{0,14}?)(?=$|[\s,.;:)\]!?])/g, (all, d, sp, unit) => {
    for (const [re, word] of UNITS) {
      re.lastIndex = 0;
      const m = re.exec(unit);
      if (m && m.index === 0 && m[0].length === unit.length) return `${d} ${word}`;
    }
    return all;
  });
}

const SYMBOLS = [
  [/≈|\\approx/g, " approximately "], [/≠|\\neq/g, " not equal to "],
  [/≤|\\le(?:q)?\b/g, " less than or equal to "], [/≥|\\ge(?:q)?\b/g, " greater than or equal to "],
  [/→|\\rightarrow|\\to\b|⟶/g, " gives "], [/⇌|\\rightleftharpoons/g, " in equilibrium with "],
  [/∝|\\propto/g, " is proportional to "], [/±|\\pm/g, " plus or minus "], [/∞|\\infty/g, " infinity "],
  [/∫|\\int/g, " integral of "], [/∑|\\sum/g, " sum of "], [/∂|\\partial/g, " partial "],
  [/Δ|\\Delta/g, " delta "], [/π|\\pi/g, " pi "], [/θ|\\theta/g, " theta "], [/λ|\\lambda/g, " lambda "],
  [/ω|\\omega/g, " omega "], [/α|\\alpha/g, " alpha "], [/β|\\beta/g, " beta "], [/γ|\\gamma/g, " gamma "],
  [/μ|\\mu/g, " mu "], [/ρ|\\rho/g, " rho "], [/σ|\\sigma/g, " sigma "], [/τ|\\tau/g, " tau "],
  [/ε|\\epsilon|\\varepsilon/g, " epsilon "], [/φ|\\phi/g, " phi "], [/η|\\eta/g, " eta "],
  [/√/g, " root "], [/·|\\cdot/g, " into "], [/×|\\times/g, " times "], [/÷|\\div/g, " divided by "],
  [/−/g, "-"], [/\s*\+\s*/g, " plus "],
];

/** Markdown/LaTeX → plain sentences that read well aloud. */
export function speakable(md) {
  let s = String(md || "").replace(/[^\S\n]{2,}/g, " ").replace(/\n{3,}/g, "\n\n")   // long blank runs made the patterns below very slow
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")                 // images / diagrams
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")               // links → text
    .replace(/\\(?:left|right|mathrm|text|displaystyle|mathbf|vec|hat|bar|operatorname)\b/g, "")
    .replace(/\\[,;!: ]/g, " ")                            // LaTeX spaces
    .replace(/\$+/g, " ");                                 // math delimiters (units right after "$" too)
  // fractions (twice for one level of nesting) and roots
  for (let i = 0; i < 2; i += 1) {
    s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, " $1 by $2 ")
         .replace(/\\sqrt\{([^{}]*)\}/g, " root of $1 ");
  }
  s = readUnits(s);                                        // before ^ so "m/s^2" reads as a unit
  s = s
    .replace(/\^\s*\{?\s*\\circ\s*\}?/g, " degree ")
    .replace(/(\d)\s*(?:[×x]|\\times)\s*10\s*\^\s*\{?\s*([-−]?\d+)\s*\}?/g, (_, d, p) => `${d} into ten to the power ${p.replace(/[-−]/, "minus ")}`)
    .replace(/\^\{?\s*2\s*\}?(?![\d.])|²/g, " squared ")
    .replace(/\^\{?\s*3\s*\}?(?![\d.])|³/g, " cubed ")
    .replace(/\^\{?\s*[-−]1\s*\}?(?![\d.])|⁻¹/g, " inverse ")
    .replace(/\^\{([^{}]*)\}/g, (_, p) => ` to the power ${p} `)
    .replace(/\^([-−]?\w+)/g, (_, p) => ` to the power ${p} `)
    .replace(/_\{?0\}?(?![\d])/g, " naught ")
    .replace(/_\{([^{}]*)\}/g, " $1 ").replace(/_(\w)/g, " $1 ");
  s = readUnits(s);                                        // again: "10 to the power minus 19 C" → coulomb
  for (const [re, word] of SYMBOLS) s = s.replace(re, word);
  s = s
    .replace(/\\([a-zA-Z]+)/g, "$1")                       // any other \command → its name
    .replace(/\s*=\s*/g, " equals ")
    // "-" between numbers / single-letter symbols is minus; a dash in prose stays a pause
    .replace(/(\d|\b[a-zA-Z]\b|\))\s*-\s*(?=\d|\b[a-zA-Z]\b|\()/g, "$1 minus ")
    .replace(/(^|[\s(=])-(\d)/g, "$1minus $2")
    .replace(/(\b\w{1,2}|\))\s*\/\s*(?=\w{1,2}\b|\()/g, "$1 by ")   // v/t, (a+b)/2
    .replace(/[$*_#>`|{}~\\]/g, " ")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+([,.;:!?।])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > MAX_CHARS ? cutAtSentence(s, MAX_CHARS) : s;
}

function cutAtSentence(s, max) {
  const head = s.slice(0, max);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "), head.lastIndexOf("। "));
  return end > max * 0.6 ? head.slice(0, end + 1) : head;
}

/** Split into pieces ≤ maxLen, at sentence ends first, then at spaces. */
export function splitForTts(text, maxLen = CHUNK_CHARS) {
  const sentences = String(text).match(/[^.!?।\n]+[.!?।]*[\s]*|[\n]+/g) || [String(text)];
  const out = [];
  let cur = "";
  const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ""; };
  for (const sent of sentences) {
    if (sent.length > maxLen) {                              // one giant sentence → cut at spaces
      push();
      let rest = sent;
      while (rest.length > maxLen) {
        let cut = rest.lastIndexOf(" ", maxLen);
        if (cut < maxLen * 0.5) cut = maxLen;
        out.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut);
      }
      cur = rest;
      continue;
    }
    if ((cur + sent).length > maxLen) push();
    cur += sent;
  }
  push();
  return out;
}

// Common Roman-script Hindi words → the answer is Hinglish.
const HINGLISH = new Set(("hai hain ka ki ke ko mein me se par aur ya nahi nahin kya kyun kyunki kaise " +
  "toh to bhi hi ek do teen yeh ye woh wo isse usse iska uska apna apni apne karo karte karna kar " +
  "hota hoti hote hoga hogi raha rahi rahe tha thi the jab tab agar lekin matlab samjho dekho yaad " +
  "rakho sawaal sawal jawab chalo bas wala wali wale liye sahi galat zyada kam pehle baad").split(" "));

/** "en" | "hi" | "hinglish" from the text itself. */
export function detectStyle(text) {
  const s = String(text);
  const deva = (s.match(/[ऀ-ॿ]/g) || []).length;
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  if (deva > 0 && deva >= latin * 0.4) return "hi";
  const words = s.toLowerCase().match(/[a-z]+/g) || [];
  if (!words.length) return deva ? "hi" : "en";
  const hits = words.filter((w) => HINGLISH.has(w)).length;
  return hits >= 3 && hits / words.length >= 0.08 ? "hinglish" : "en";
}

// ── Which language, which voice ────────────────────────────────
// Script of the answer → Sarvam language_code (bulbul:v4-flash accepts
// hi, bn, ta, te, gu, kn, ml, mr, pa, od, en — all "-IN"; docs 1 Dec 2026).
// One voice per language from Sarvam's v4 Flash voice list. Malayalam and
// Odia have no v4 Flash persona yet (codes accepted) → our default voice;
// audition before relying on them (ROADMAP VOICE-LANG).
const SCRIPTS = [
  // [regex for the script's letters, language key]
  [/[\u0900-\u097F]/g, "deva"],          // Hindi / Marathi
  [/[\u0980-\u09FF]/g, "bn"],            // Bengali (Assamese shares it)
  [/[\u0A00-\u0A7F]/g, "pa"],            // Gurmukhi
  [/[\u0A80-\u0AFF]/g, "gu"],
  [/[\u0B00-\u0B7F]/g, "od"],            // Odia
  [/[\u0B80-\u0BFF]/g, "ta"],
  [/[\u0C00-\u0C7F]/g, "te"],
  [/[\u0C80-\u0CFF]/g, "kn"],
  [/[\u0D00-\u0D7F]/g, "ml"],
  [/[A-Za-z]/g, "latin"],
  // scripts Sarvam can't read yet (Urdu/Arabic, CJK, Cyrillic, Thai, …)
  [/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0400-\u04FF\u0E00-\u0E7F\u0590-\u05FF]/g, "other"],
];

// Words that are clearly Marathi, not Hindi (Devanagari).
const MARATHI = new Set("आहे आहेत आणि नाही आहोत म्हणजे मध्ये त्याचा त्याची त्याचे याचा याची याचे होते होता होती करा करतो करते आपण तुम्ही आम्ही कसे काय किंवा पण जर तर म्हणून हे ते ही ची चा चे ला ने वर".split(" "));
const HINDI = new Set("है हैं और नहीं में का की के को यह वह से पर भी तो कि जो अगर लेकिन इसलिए हम आप होता होती होते करो करें क्या कैसे".split(" "));

export const LANGS = {
  en:       { code: "en-IN" },
  hinglish: { code: "en-IN" },               // Roman Hinglish: English numbers/units, enhi voice
  hi:       { code: "hi-IN" },
  mr: { code: "mr-IN", speaker: "ishita_mr_conversational" },
  bn: { code: "bn-IN", speaker: "roopa_bn_conversational" },
  gu: { code: "gu-IN", speaker: "pooja_gu_conversational" },
  pa: { code: "pa-IN", speaker: "harpreet_pa_narration" },
  ta: { code: "ta-IN", speaker: "gokul_ta_narration" },
  te: { code: "te-IN", speaker: "kavitha_te_conversation" },
  kn: { code: "kn-IN", speaker: "chaitra_kn_conversation" },
  ml: { code: "ml-IN" },                     // no v4 Flash persona listed → default voice
  od: { code: "od-IN" },                     // no v4 Flash persona listed → default voice
};

/** "en" | "hinglish" | "hi" | "mr" | "bn" | "gu" | "pa" | "od" | "ta" | "te" | "kn" | "ml" | "unsupported" */
export function detectLanguage(text) {
  const s = String(text);
  const counts = SCRIPTS.map(([re, key]) => [key, (s.match(re) || []).length]);
  const letters = counts.reduce((n, [, c]) => n + c, 0);
  if (!letters) return "en";
  const indic = counts.filter(([k]) => k !== "latin" && k !== "other").sort((a, b) => b[1] - a[1])[0];
  const latin = counts.find(([k]) => k === "latin")[1];
  const other = counts.find(([k]) => k === "other")[1];
  // the answer's own script wins over English formula/unit words around it
  if (indic[1] > 0 && indic[1] >= latin * 0.4 && indic[1] >= other) {
    if (indic[0] !== "deva") return indic[0];
    const words = s.match(/[\u0900-\u097F]+/g) || [];
    const mr = words.filter((w) => MARATHI.has(w)).length;
    const hi = words.filter((w) => HINDI.has(w)).length;
    return mr >= 3 && mr > hi * 2 ? "mr" : "hi";
  }
  if (other > latin) return "unsupported";
  return detectStyle(s) === "hinglish" ? "hinglish" : "en";
}

/** { lang, code, speaker } for this text, or null when Sarvam can't read its language. */
export function voiceFor(text) {
  const lang = detectLanguage(text);
  if (lang === "unsupported") return null;
  const l = LANGS[lang];
  return { lang, code: l.code, speaker: l.speaker || sarvamSpeaker() };   // SARVAM_TTS_SPEAKER: en / Hinglish / hi (+ ml, od)
}

// kept for callers/tests: hi → hi-IN, everything else → en-IN
export const languageCodeFor = (style) => (LANGS[style]?.code ?? "en-IN");

// Cache key includes language + speaker, so changing either never replays old audio.
export const ttsHash = (text, voice = voiceFor(text)) =>
  crypto.createHash("sha256").update(`sarvam|${SARVAM_MODEL}|${voice?.code}|${voice?.speaker}|${text}`).digest("hex");

export const sarvamCostInr = (chars) => (chars * SARVAM_TTS_INR_PER_10K_CHARS) / 10_000;
/** What reading this text with Sarvam would cost, in ₹ (for the monthly cap check). */
export const estimateTtsInr = (text) => sarvamCostInr(speakable(text).length);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function providerError(status, code) {
  const err = new Error(`tts ${status}${code ? ` ${code}` : ""}`);
  err.name = "AiProviderError";
  err.status = status;
  err.providerCode = code || null;
  return err;
}

async function sarvamOnce(text, voice) {
  const r = await fetch(SARVAM_URL, {
    method: "POST",
    headers: { "api-subscription-key": sarvamKey(), "Content-Type": "application/json" },
    body: JSON.stringify({
      text, language_code: voice.code, model: SARVAM_MODEL, speaker: voice.speaker,
      pace: 1.0, speech_sample_rate: 24000, output_audio_codec: "mp3", enable_preprocessing: true,
    }),
    signal: AbortSignal.timeout(SARVAM_TIMEOUT_MS),
  });
  if (!r.ok) {
    let code = null;
    try { code = (await r.json())?.error?.code ?? null; } catch { /* not JSON */ }
    throw providerError(r.status, code);
  }
  const body = await r.json();
  const parts = Array.isArray(body?.audios) ? body.audios : [];
  if (!parts.length) throw providerError(502, "empty_audio");
  return Buffer.concat(parts.map((b64) => Buffer.from(String(b64), "base64")));
}

const retryable = (err) => err?.name === "TimeoutError" || err?.status === 429 || (err?.status >= 500);

/** One chunk, with ONE retry on 429 / 5xx / timeout (backoff + jitter). */
async function sarvamChunk(text, voice) {
  try {
    return await sarvamOnce(text, voice);
  } catch (err) {
    if (!retryable(err)) throw err;
    await sleep(500 + Math.floor(Math.random() * 700));
    return sarvamOnce(text, voice);
  }
}

/** All chunks (2 at a time), MP3 frames joined in order. Reports chars actually billed. */
async function sarvamSpeak(clean, voice) {
  const chunks = splitForTts(clean);
  const audios = new Array(chunks.length);
  let billedChars = 0;
  let failure = null;
  let next = 0;
  const worker = async () => {
    while (next < chunks.length && !failure) {
      const i = next++;
      try {
        audios[i] = await sarvamChunk(chunks[i], voice);
        billedChars += chunks[i].length;
      } catch (err) { failure = failure || err; }
    }
  };
  await Promise.all([worker(), worker()]);
  if (failure) { failure.billedChars = billedChars; throw failure; }
  return { audio: Buffer.concat(audios), billedChars, chunks: chunks.length };
}

async function openAiSpeak(clean) {
  const r = await fetch(`${env.OPENAI_BASE_URL}/audio/speech`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OPENAI_MODEL, voice: OPENAI_VOICE, input: clean, response_format: "mp3",
      instructions: "You are a warm Indian teacher. Read Hinglish words with natural Hindi pronunciation and English science terms clearly. Read formulas the way a teacher says them aloud.",
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!r.ok) throw providerError(r.status);
  return Buffer.from(await r.arrayBuffer());
}

function logUsage({ userId, plan, model, status, costInr, latencyMs, errorCode = null, usedFallback = false }) {
  return AiUsage.create({
    userId, day: istDayKey(), kind: "voice", plan, model, effort: "none", status, errorCode, usedFallback,
    costUsd: costInr / env.AI_USD_INR, costInr, latencyMs,
  }).catch(() => {});
}

/**
 * Read `text` aloud. Returns { audio, cached, provider } or null (nothing to
 * read / AI paused). Throws { name: "AiProviderError" | "TimeoutError" } on
 * provider failure, { name: "TtsTooLarge" } if the mp3 would be > 2.5 MB and
 * { name: "TtsOverCap" } if it would cost more than `remainingInr`, and
 * { name: "TtsUnsupportedLanguage" } (before any paid call) for a script
 * Sarvam can't read, e.g. Urdu.
 */
export async function speak(text, { userId, plan, remainingInr = Infinity, now = new Date() }) {
  const clean = speakable(text);
  if (clean.length < 2) return null;
  const voice = voiceFor(clean);
  if (!voice) {
    const err = new Error("tts language not supported");
    err.name = "TtsUnsupportedLanguage";
    throw err;
  }
  const hash = ttsHash(clean, voice);
  const hit = await TtsAudio.findOne({ hash }).lean();
  if (hit) return { audio: Buffer.from(hit.audio.buffer ?? hit.audio), cached: true, provider: "cache" };

  if (aiPaused()) return null;
  if (sarvamCostInr(clean.length) > remainingInr) {
    const err = new Error("tts over monthly cap");
    err.name = "TtsOverCap";
    throw err;
  }

  const started = Date.now();
  let audio = null;
  let provider = null;
  let sarvamErr = null;

  if (sarvamConfigured()) {
    try {
      const out = await sarvamSpeak(clean, voice);
      audio = out.audio;
      provider = "sarvam";
      logUsage({ userId, plan, model: SARVAM_MODEL, status: "ok", costInr: sarvamCostInr(out.billedChars), latencyMs: Date.now() - started });
    } catch (err) {
      sarvamErr = err;
      // chunks that did succeed were still billed — count them in the caps
      logUsage({ userId, plan, model: SARVAM_MODEL, status: "error", costInr: sarvamCostInr(err.billedChars || 0),
        latencyMs: Date.now() - started, errorCode: String(err.status || err.name || "error") });
    }
  }

  if (!audio) {
    if (!openAiFallbackAllowed(now)) throw sarvamErr || providerError(503, "tts_not_configured");
    const t0 = Date.now();
    audio = await openAiSpeak(clean);
    provider = "openai";
    const usd = (clean.split(/\s+/).length / 150) * OPENAI_TTS_USD_PER_MIN;
    logUsage({ userId, plan, model: OPENAI_MODEL, status: "ok", costInr: usd * env.AI_USD_INR, latencyMs: Date.now() - t0, usedFallback: true });
  }

  if (audio.length > MAX_AUDIO_BYTES) {
    const err = new Error("tts audio too large");
    err.name = "TtsTooLarge";
    throw err;
  }
  // Only Sarvam audio is cached: a fallback clip should not pin the old voice for 3 days.
  if (provider === "sarvam") await TtsAudio.updateOne({ hash }, { $setOnInsert: { hash, audio } }, { upsert: true }).catch(() => {});
  return { audio, cached: false, provider };
}
