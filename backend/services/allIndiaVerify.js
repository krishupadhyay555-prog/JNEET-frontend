// ============================================================
//  JNEET+ AI — services/allIndiaVerify.js
//  Checks EVERY All-India question before the paper is saved
//  (founder, 12 Dec 2026). A question with any problem is swapped by
//  services/allIndiaMock.js until the paper has 0 failures.
//    PYQ:  NTA key present + still equal to the builder-verified NTA key
//          in content/pyq, status ok, 4 options / NTA numeric value,
//          image files exist, current-syllabus chapter, not used in an
//          earlier All-India paper.
//    Bank: tough, MCQ with 4 distinct options + one key, explanation,
//          current-syllabus chapter; numerical answers re-computed in
//          code (tools/bank/verify_computed.py, maths via sympy) when a
//          `computed` map is given (the laptop script always gives one).
//    Both: no duplicate id or text inside the paper.
// ============================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadPapers } from "./pyq.js";
import { inSyllabus } from "../config/syllabus.js";

export const PYQ_IMAGE_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "public", "pyq");

const normText = (t) => String(t ?? "").toLowerCase().replace(/\s+/g, " ").trim();
const normOpt = (t) => String(t ?? "").toLowerCase().replace(/\s+/g, "").replace(/−/g, "-");
export const isNumericalAnswer = (q) => q.source !== "pyq" && /\d/.test(String(q.options?.[q.correctIndex] ?? ""));

let paperIndex = null;
function pyqSource(ref) {
  if (!paperIndex) paperIndex = new Map(loadPapers().map((d) => [d.id, d]));
  const [paperId, n] = String(ref ?? "").split("#");
  const d = paperIndex.get(paperId);
  return d ? { paper: d, q: d.questions.find((x) => x.n === Number(n)) } : null;
}

function checkPyq(q, examMode, { imageRoot, usedRefs }) {
  const p = [];
  const src = pyqSource(q.pyqRef);
  if (!src?.q) return ["PYQ not found in content/pyq"];
  const { paper, q: s } = src;
  if (paper.exam !== examMode) p.push("wrong exam");
  if (s.status !== "ok" || s.verified !== true) p.push("NTA key not verified (status/verified)");
  if (s.oldSyllabus) p.push("old syllabus");
  if (s.type === "mcq") {
    if (!Array.isArray(s.correct) || s.correct.length !== 1) p.push("NTA key missing / not one option");
    else if (q.correctIndex !== s.correct[0]) p.push("answer ≠ NTA key");
    const shown = s.optionsInImage === true || (s.optImg ?? []).filter(Boolean).length === 4 || (s.options ?? []).filter((o) => String(o).trim()).length === 4;
    if ((s.options ?? []).length !== 4 || !shown) p.push("not 4 options");
  } else if (s.type === "numeric") {
    const nta = (s.answers ?? [s.answer]).map(String);
    if (!String(s.answer ?? "").trim()) p.push("NTA numeric answer missing");
    else if (!(q.answers ?? []).length || q.answers.some((a, i) => String(a) !== nta[i])) p.push("answer ≠ NTA key");
  } else p.push("unknown type");
  if (q.type !== (s.type === "numeric" ? "numeric" : "mcq")) p.push("type changed");
  if (!inSyllabus(examMode, q.subject, s.chapter) || q.chapter !== s.chapter) p.push(`chapter not in current syllabus: ${s.chapter}`);
  if (!s.qimg && !String(s.text ?? "").trim()) p.push("no question text or image");
  if (imageRoot && fs.existsSync(imageRoot)) {
    for (const f of [s.qimg, s.fig, ...(s.optImg ?? [])].filter(Boolean)) {
      if (!fs.existsSync(path.join(imageRoot, paper.id, f))) p.push(`image missing: ${paper.id}/${f}`);
    }
  }
  if (usedRefs?.has(q.pyqRef)) p.push("used in an earlier All-India paper");
  return p;
}

function checkBank(q, examMode, { computed }) {
  const p = [];
  if (q.type !== "mcq") p.push("bank question is not an MCQ");
  const opts = q.options ?? [];
  if (opts.length !== 4 || opts.some((o) => !String(o).trim())) p.push("not 4 options");
  else if (new Set(opts.map(normOpt)).size !== 4) p.push("options not distinct");
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) p.push("answer key missing");
  if (q.difficulty !== "tough") p.push("not tough");
  if (q.level === "advanced") p.push("JEE Advanced level");
  if (!String(q.explanation ?? "").trim()) p.push("no explanation");
  if (!String(q.questionText ?? "").trim()) p.push("no question text");
  if (!inSyllabus(examMode, q.subject, q.chapter)) p.push(`chapter not in current syllabus: ${q.chapter}`);
  if (q.imageUrl && !/^https:\/\//.test(q.imageUrl)) p.push("bad image URL");
  if (computed && isNumericalAnswer(q)) {
    const c = computed.get(String(q.questionId));
    if (c === "mismatch") p.push("answer ≠ value recomputed in code");
    else if (c !== "ok") p.push("numerical answer not recomputed in code");
  }
  return p;
}

// questions: paper snapshots (+ `difficulty`/`level` for bank ones).
// Returns { failures: [{ index, problems }], rows } — rows feed the report.
export function verifyPaper(questions, examMode, { imageRoot = PYQ_IMAGE_ROOT, usedRefs = new Set(), computed = null } = {}) {
  const ids = new Set();
  const texts = new Set();
  const failures = [];
  const rows = questions.map((q, index) => {
    const problems = q.source === "pyq" ? checkPyq(q, examMode, { imageRoot, usedRefs }) : checkBank(q, examMode, { computed });
    const id = String(q.questionId);
    if (ids.has(id)) problems.push("duplicate question");
    ids.add(id);
    const t = normText(q.questionText);
    if (t) { if (texts.has(t)) problems.push("duplicate question text"); texts.add(t); }
    if (problems.length) failures.push({ index, problems });
    return { index, source: q.source, subject: q.subject, chapter: q.chapter, type: q.type, ref: q.pyqRef ?? id, problems };
  });
  return { failures, rows };
}

export function mixOf(questions) {
  const pyq = questions.filter((q) => q.source === "pyq").length;
  return { total: questions.length, pyq, bank: questions.length - pyq, pyqPct: questions.length ? Math.round((pyq / questions.length) * 1000) / 10 : 0 };
}

export function renderReport({ examMode, weekKey, questions, rounds, swapped, verification, computedUsed }) {
  const m = mixOf(questions);
  const bySubject = {};
  for (const q of questions) {
    const s = (bySubject[q.subject] ??= { pyq: 0, bank: 0, numeric: 0 });
    s[q.source === "pyq" ? "pyq" : "bank"]++;
    if (q.type === "numeric") s.numeric++;
  }
  const L = [
    `# All-India paper report — ${examMode} · ${weekKey}`, "",
    `- Questions: **${m.total}** · PYQs **${m.pyq} (${m.pyqPct}%)** · tough bank **${m.bank} (${Math.round((100 - m.pyqPct) * 10) / 10}%)**`,
    `- Check rounds: ${rounds} · questions swapped: ${swapped.length} · **failures now: ${verification.failures.length}**`,
    `- Bank numericals recomputed in code (sympy for maths): ${computedUsed ? "yes" : "no (server auto-build)"}`, "",
    "| Subject | PYQ | Bank | Numerical |", "|---|---|---|---|",
    ...Object.entries(bySubject).map(([s, v]) => `| ${s} | ${v.pyq} | ${v.bank} | ${v.numeric} |`), "",
    "Checks per question: answer key present · PYQ answer = NTA final key · 4 options (MCQ) / NTA value (numerical) · no duplicate · chapter in current NTA syllabus · PYQ images exist · bank = tough, numericals recomputed in code.", "",
  ];
  if (swapped.length) {
    L.push("## Swapped out", "");
    for (const s of swapped) L.push(`- ${s.subject} · ${s.ref}: ${s.problems.join("; ")}`);
    L.push("");
  }
  L.push("## Questions", "", "| # | Source | Subject | Chapter | Type | Ref | Result |", "|---|---|---|---|---|---|---|");
  for (const r of verification.rows) L.push(`| ${r.index + 1} | ${r.source} | ${r.subject} | ${r.chapter} | ${r.type} | ${r.ref} | ${r.problems.length ? `❌ ${r.problems.join("; ")}` : "✅"} |`);
  return `${L.join("\n")}\n`;
}
