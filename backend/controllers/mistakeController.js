import mongoose from "mongoose";
import MistakeEntry from "../models/MistakeEntry.js";
import { hasTier } from "../middleware/requireTier.js";
import { mistakeSummary, publicMistake, isRight, nextState, backfillAllIndiaMistakes } from "../services/mistakes.js";

const STATUSES = new Set(["due", "open", "cleared"]);

// Counts for everyone (free users see what is waiting for them).
export const summary = async (req, res, next) => {
  try {
    await backfillAllIndiaMistakes(req.user.id).catch((e) => console.error("[mistakes] backfill:", e.message));
    const s = await mistakeSummary(req.user.id, new Date(), req.user.examMode);
    res.json({ success: true, ...s, unlocked: hasTier(req.user.plan, "pro") });
  } catch (err) { next(err); }
};

const SOURCES = { pyq: /^pyq:/, bank: /^bank:/ };
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

// Shared by the list and the chapter counts: status + subject/chapter/source.
function listFilter(req, { withChapter = true } = {}) {
  const status = STATUSES.has(req.query.status) ? req.query.status : "due";
  // NEET and JEE keep separate notebooks (same as WMS / analytics / the AI profile).
  const filter = { userId: new mongoose.Types.ObjectId(String(req.user.id)), examMode: req.user.examMode === "JEE" ? "JEE" : "NEET" };
  if (status === "cleared") filter.resolvedAt = { $ne: null };
  else filter.resolvedAt = null;
  if (status === "due") filter.nextReviewAt = { $lte: new Date() };
  const subject = str(req.query.subject, 40);
  const chapter = str(req.query.chapter, 120);
  if (subject) filter.subject = subject;
  if (withChapter && chapter) filter.chapter = chapter;
  if (SOURCES[req.query.source]) filter.key = SOURCES[req.query.source];
  return { status, filter };
}

export const list = async (req, res, next) => {
  try {
    await backfillAllIndiaMistakes(req.user.id).catch((e) => console.error("[mistakes] backfill:", e.message));
    const { status, filter } = listFilter(req);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50);
    const sort = status === "cleared" ? { resolvedAt: -1 } : { nextReviewAt: 1, wrongCount: -1 };
    const rows = await MistakeEntry.find(filter).sort(sort).limit(limit).lean();
    res.json({ success: true, items: rows.map(publicMistake) });
  } catch (err) { next(err); }
};

async function own(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ success: false, error: "Not found." }); return null; }
  const m = await MistakeEntry.findOne({ _id: req.params.id, userId: req.user.id });
  if (!m) res.status(404).json({ success: false, error: "Not found." });
  return m;
}

export const answer = async (req, res, next) => {
  try {
    const m = await own(req, res);
    if (!m) return;
    const right = isRight(m.q, req.body);
    Object.assign(m, nextState(m, right));
    await m.save();
    res.json({
      success: true, correct: right,
      correctIndex: m.q.correctIndex, answers: m.q.answers ?? [], explanation: m.q.explanation ?? "",
      mistake: publicMistake(m.toObject()),
    });
  } catch (err) { next(err); }
};

export const master = async (req, res, next) => {
  try {
    const m = await own(req, res);
    if (!m) return;
    m.resolvedAt = new Date();
    await m.save();
    res.json({ success: true, mistake: publicMistake(m.toObject()) });
  } catch (err) { next(err); }
};

// Chapter list with counts for the chapter filter (same status/subject/source).
export const chapters = async (req, res, next) => {
  try {
    const { filter } = listFilter(req, { withChapter: false });
    const rows = await MistakeEntry.aggregate([{ $match: filter }, { $group: { _id: "$chapter", n: { $sum: 1 } } },
      { $sort: { n: -1, _id: 1 } }, { $limit: 100 }]);
    res.json({ success: true, chapters: rows.map((r) => ({ chapter: r._id, n: r.n })) });
  } catch (err) { next(err); }
};

// Undo "Mark as fixed": master only stamps resolvedAt, so clearing it
// restores exactly the old schedule (streak, stage, next review).
export const unmaster = async (req, res, next) => {
  try {
    const m = await own(req, res);
    if (!m) return;
    m.resolvedAt = null;
    await m.save();
    res.json({ success: true, mistake: publicMistake(m.toObject()) });
  } catch (err) { next(err); }
};
