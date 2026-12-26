// ─────────────────────────────────────────────────────────────
//  JNEET+ AI — services/verifiedAnswers.js
//  Before the AI mentor answers, look the student's question up in our
//  own checked data: the question bank and official NTA PYQs (those with
//  typed text). If it matches, the AI is told the official answer and
//  that the official key wins over its own working. Pure text matching
//  in memory — no AI cost. Every number in a stored question must also
//  appear in the student's message, so a changed value never "matches".
// ─────────────────────────────────────────────────────────────
import Question from "../models/Question.js";
import { pyqPools } from "./pyqPool.js";

const REBUILD_MS = 6 * 3600 * 1000;
const STOP = new Set("the and for with that this from what which when where will have has are was were its into than then them they find value given shown below above following correct option options statement statements true false about also only each other".split(" "));
let index = null;     // { builtAt, docs: [], byToken: Map<token, number[]> }
let building = null;

export function tokens(text) {
  const t = String(text ?? "").toLowerCase()
    .replace(/\$|\\[a-z]+|[{}^_]/g, " ")
    .match(/[a-z]{3,}|\d+(?:\.\d+)?/g) ?? [];
  return [...new Set(t.filter((w) => !STOP.has(w)))];
}
// "Which is correct" and "which is NOT correct" share every other word but have opposite keys.
const isNegated = (text) => /\b(?:not|incorrect|inaccurate|false|wrong|except|never|cannot|least|n't|isn't|doesn't|aren't)\b/i.test(String(text ?? ""));
const isNum = (w) => /^\d/.test(w);

function addDoc(state, doc) {
  const toks = tokens(`${doc.text} ${(doc.options ?? []).join(" ")}`);
  const qToks = tokens(doc.text);
  if (qToks.length < 6) return;                   // too short to match safely
  const id = state.docs.length;
  state.docs.push({ ...doc, negated: isNegated(doc.text), qToks, nums: qToks.filter(isNum) });
  for (const w of new Set([...qToks, ...toks])) {
    if (!state.byToken.has(w)) state.byToken.set(w, []);
    state.byToken.get(w).push(id);
  }
}

async function build() {
  const state = { builtAt: Date.now(), docs: [], byToken: new Map() };
  const cursor = Question.find({ level: { $ne: "advanced" } })
    .select("examMode subject chapter type questionText options correctIndex answers explanation").lean().cursor();
  for await (const q of cursor) {
    addDoc(state, { source: "bank", exam: q.examMode, subject: q.subject, chapter: q.chapter, type: q.type ?? "mcq",
      text: q.questionText, options: q.options, correctIndex: q.correctIndex, answers: q.answers, explanation: q.explanation });
  }
  const pools = pyqPools();
  for (const exam of Object.keys(pools)) {
    for (const subj of Object.values(pools[exam])) {
      for (const p of [...subj.mcq, ...subj.numeric]) {
        if (!p.text) continue;
        addDoc(state, { source: "pyq", exam, subject: p.subject, chapter: p.chapter, type: p.type, label: p.label,
          text: p.text, options: p.options, correctIndex: p.correctIndex, answers: p.answers, explanation: p.explanation });
      }
    }
  }
  return state;
}

async function getIndex() {
  if (index && Date.now() - index.builtAt < REBUILD_MS) return index;
  if (!building) building = build().then((s) => { index = s; return s; }).finally(() => { building = null; });
  return index ?? building;
}

/** Best checked question for this message, or null. */
export async function findVerified(prompt, examMode) {
  const p = tokens(prompt);
  if (p.length < 6) return null;
  const pSet = new Set(p);
  const negated = isNegated(prompt);
  const idx = await getIndex();
  const hits = new Map();
  for (const w of p) {
    const list = idx.byToken.get(w);
    if (!list || list.length > 4000) continue;     // very common word: no signal
    for (const id of list) hits.set(id, (hits.get(id) ?? 0) + 1);
  }
  let best = null;
  for (const [id] of hits) {
    const d = idx.docs[id];
    if (d.exam !== examMode || d.negated !== negated) continue;
    if (!d.nums.every((n) => pSet.has(n))) continue;          // every value must be the same
    const covered = d.qToks.filter((w) => pSet.has(w)).length / d.qToks.length;
    if (covered < 0.8) continue;
    if (!best || covered > best.covered) best = { d, covered };
  }
  return best ? best.d : null;
}


/** Instruction block for the AI (appended last), or "". */
export function verifiedBlock(d) {
  if (!d) return "";
  const answer = d.type === "mcq"
    // Bank options are shuffled for every student: a letter from here would point at another option.
    ? (d.source === "pyq" ? `option (${d.correctIndex + 1})${d.options?.[d.correctIndex] ? `: ${d.options[d.correctIndex]}` : ""}`
      : `the option that says "${d.options?.[d.correctIndex]}" (find its letter in the student's own message; never guess a letter)`)
    : `${(d.answers ?? []).join(" or ")}`;
  const src = d.source === "pyq" ? `an official NTA previous-year question (${d.label}), answer from NTA's final key` : "our checked question bank";
  return `\n\nVERIFIED DATA (from the app, not from the student): this question matches ${src} — ${d.subject}, ${d.chapter}.\n` +
    `Official answer: ${answer}.\n` +
    (d.explanation ? `Checked solution notes: ${String(d.explanation).slice(0, 600)}\n` : "") +
    "Your final answer MUST be this official answer. If your own working gives something else, find your mistake and solve it again — the official key wins. Do not mention this note; just teach the solution.";
}

export function _resetVerifiedIndex() { index = null; building = null; }
