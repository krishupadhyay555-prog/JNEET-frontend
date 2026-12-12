// ============================================================
//  JNEET+ AI — scripts/buildAllIndiaPaper.js   (founder runs it on the laptop)
//
//    node scripts/buildAllIndiaPaper.js --week 2026-12-13 --exam JEE            (dry run)
//    node scripts/buildAllIndiaPaper.js --week 2026-12-13 --exam JEE --yes      (save)
//    node scripts/buildAllIndiaPaper.js --week 2026-12-06 --exam NEET --practice --yes
//
//  Builds the All-India paper (75–80% PYQs + tough bank), checks EVERY
//  question (services/allIndiaVerify.js + bank numericals re-computed in
//  code by tools/bank/verify_computed.py, maths via sympy), swaps any
//  failure and re-checks until 0 failures, then writes the report to
//  content/allindia-report-<week>-<exam>.md. Dry run by default.
//  Never touches a week that already has sittings (prints and skips).
//  --practice: a past week that was missed → saved as a practice paper
//  (no rank list), only if that week has no leaderboard data.
//  Needs: MONGO_URI (or MONGODB_URI) in backend/.env, Python 3 + sympy (Windows: py -m pip install sympy).
// ============================================================

import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import AllIndiaMock from "../models/AllIndiaMock.js";
import TestAttempt from "../models/TestAttempt.js";
import { buildVerifiedPaper, usedPyqRefs, mockDoc, windowFor } from "../services/allIndiaMock.js";
import { isNumericalAnswer, renderReport, mixOf } from "../services/allIndiaVerify.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPORT_DIR = path.join(HERE, "..", "content");
const VERIFY_PY = path.join(HERE, "..", "..", "tools", "bank", "verify_computed.py");

export function parseArgs(argv) {
  const a = { week: null, exam: null, practice: false, yes: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--week") a.week = argv[++i];
    else if (argv[i] === "--exam") a.exam = String(argv[++i] ?? "").toUpperCase();
    else if (argv[i] === "--practice") a.practice = true;
    else if (argv[i] === "--yes") a.yes = true;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.week ?? "") || new Date(`${a.week}T00:00:00Z`).getUTCDay() !== 0) throw new Error("--week must be a Sunday, YYYY-MM-DD");
  if (!["JEE", "NEET"].includes(a.exam)) throw new Error("--exam must be JEE or NEET");
  return a;
}

// Bank numericals → python re-computes them in code. Cached across rounds.
export function pythonComputedCheck() {
  const cache = new Map();
  return async (questions) => {
    const todo = questions.filter((q) => isNumericalAnswer(q) && !cache.has(String(q.questionId)));
    if (todo.length) {
      const input = JSON.stringify(todo.map((q) => ({ key: String(q.questionId), examMode: q.examMode, questionText: q.questionText, correct: q.options[q.correctIndex] })));
      // Windows has "py"/"python", Linux/Mac "python3"; PYTHON env wins.
      const tries = [process.env.PYTHON, "python3", "python", "py"].filter(Boolean);
      let r;
      for (const cmd of tries) {
        r = spawnSync(cmd, [VERIFY_PY], { input, encoding: "utf-8", maxBuffer: 16 * 1024 * 1024 });
        if (!r.error && r.status === 0) break;
      }
      if (r.error || r.status !== 0) throw new Error(`verify_computed.py failed — install Python, then: py -m pip install sympy\n${(r.stderr || r.error?.message || "").slice(-800)}`);
      for (const [k, v] of Object.entries(JSON.parse(r.stdout))) cache.set(k, v);
    }
    return cache;
  };
}

export async function run(args, { computedCheck = pythonComputedCheck(), now = new Date(), log = console.log, reportDir = REPORT_DIR } = {}) {
  const { week, exam, practice, yes } = args;
  const existing = await AllIndiaMock.findOne({ examMode: exam, weekKey: week });
  if (existing) {
    const sittings = await TestAttempt.countDocuments({ allIndiaMockId: existing._id });
    if (sittings > 0) { log(`SKIP ${exam} ${week}: already has ${sittings} sitting(s) — not touched.`); return { skipped: true }; }
  }
  const past = now > windowFor(week, 0).closesAt;
  if (past && !practice) { log(`STOP ${week} is over — use --practice to save it as a practice paper.`); return { refused: true }; }
  if (!past && practice) { log(`STOP ${week} is not over — --practice is only for missed weeks.`); return { refused: true }; }

  const tagged = async (qs) => computedCheck(qs.map((q) => ({ ...q, examMode: exam })));
  const paper = await buildVerifiedPaper(exam, { usedRefs: await usedPyqRefs(exam, week), computedCheck: computedCheck && tagged });
  const reportFile = path.join(reportDir, `allindia-report-${week}-${exam.toLowerCase()}.md`);
  if (paper.verification) {
    fs.writeFileSync(reportFile, renderReport({ examMode: exam, weekKey: week, questions: paper.questions ?? [], rounds: paper.rounds ?? 0, swapped: paper.swapped ?? [], verification: paper.verification, computedUsed: Boolean(computedCheck) }));
    log(`Report: ${path.relative(process.cwd(), reportFile)}`);
  }
  if (paper.error) { log(`FAILED ${exam} ${week}: ${paper.error}`); return { error: paper.error }; }

  const m = mixOf(paper.questions);
  log(`${exam} ${week}${practice ? " (practice)" : ""}: ${m.total} Q · ${m.pyq} PYQ (${m.pyqPct}%) · ${m.bank} tough bank · ${paper.swapped.length} swapped · 0 failures`);
  if (!yes) { log("Dry run — nothing saved. Add --yes to save."); return { dryRun: true, paper }; }

  // re-check right before writing: a sitting may have started meanwhile
  if (existing) {
    if (await TestAttempt.countDocuments({ allIndiaMockId: existing._id }) > 0) { log("SKIP: a sitting started meanwhile — not touched."); return { skipped: true }; }
    await AllIndiaMock.deleteOne({ _id: existing._id });
  }
  const saved = await AllIndiaMock.create(mockDoc(exam, week, paper, { practiceOnly: practice }));
  log(`Saved ${saved.title} (${saved._id}).`);
  return { saved };
}

// Windows: drive-letter / slash case can differ, so compare normalised paths.
const norm = (p) => path.resolve(p).toLowerCase();
const isMain = process.argv[1] && norm(fileURLToPath(import.meta.url)) === norm(process.argv[1]);
if (isMain) {
  dotenv.config();
  console.log("Connecting to the database…");
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  try {
    const args = parseArgs(process.argv.slice(2));
    if (!uri) throw new Error("MONGO_URI / MONGODB_URI missing in backend/.env");
    await mongoose.connect(uri);
    console.log("Connected. Building the paper (can take 1–2 min)…");
    const r = await run(args);
    process.exitCode = r.error ? 1 : 0;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}
