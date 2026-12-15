// ============================================================
//  JNEET+ AI — controllers/bookmarkController.js
//  Question bookmarks: save from a finished test / revision, list with
//  search + subject/chapter filter, delete with Undo, "Revise these"
//  (answers checked on the server, key shown only after answering).
// ============================================================
import mongoose from "mongoose";
import QuestionBookmark from "../models/QuestionBookmark.js";
import TestAttempt from "../models/TestAttempt.js";
import AllIndiaMock from "../models/AllIndiaMock.js";
import { isRight } from "../services/mistakes.js";

export const MAX_BOOKMARKS = 500;
const UNDO_MS = 24 * 3600 * 1000;           // a deleted bookmark can be restored for a day
const SNAP = ["questionId", "subject", "chapter", "type", "source", "pyqRef", "pyqLabel", "questionText", "options", "correctIndex",
  "answers", "imageUrl", "imageW", "figUrl", "optionImages", "optionImageW", "optionsInImage", "explanation"];
const HIDDEN = ["correctIndex", "answers", "explanation"];
const keyOf = (q) => (q.source === "pyq" && q.pyqRef ? `pyq:${q.pyqRef}` : `bank:${q.questionId}`);
const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function publicBookmark(b) {
  const q = { ...b.q };
  for (const k of HIDDEN) delete q[k];
  return { id: String(b._id), subject: b.subject, chapter: b.chapter, attemptId: b.attemptId ? String(b.attemptId) : null, createdAt: b.createdAt, q };
}

// The key may only be saved once the student has seen it: a submitted
// attempt (All-India: after the mock closed) or a revision question already answered.
async function keyVisible(attempt, q) {
  if (attempt.mode === "revision" && (q.revealedAt || (q.selectedIndex !== null && q.selectedIndex !== undefined))) return true;
  if (attempt.status !== "submitted") return false;
  if (!attempt.allIndiaMockId) return true;
  const mock = await AllIndiaMock.findById(attempt.allIndiaMockId).select("closesAt").lean();
  return !mock || Date.now() > mock.closesAt.getTime();
}

export const addBookmark = async (req, res, next) => {
  try {
    const { attemptId, questionId } = req.body;
    if (!mongoose.isValidObjectId(attemptId)) return res.status(404).json({ success: false, error: "Question not found in your tests." });
    const attempt = await TestAttempt.findOne({ _id: attemptId, userId: req.user.id }).lean();
    const q = attempt?.questions?.find((x) => String(x.questionId) === questionId);
    if (!q) return res.status(404).json({ success: false, error: "Question not found in your tests." });
    if (!(await keyVisible(attempt, q))) {
      return res.status(409).json({ success: false, code: "NOT_YET", error: "You can bookmark this question after the test (or once you've answered it)." });
    }
    const key = keyOf(q);
    const existing = await QuestionBookmark.findOne({ userId: req.user.id, key }).select("_id deletedAt").lean();
    if (!existing || existing.deletedAt) {
      const count = await QuestionBookmark.countDocuments({ userId: req.user.id, deletedAt: null });
      if (count >= MAX_BOOKMARKS) return res.status(409).json({ success: false, error: `You can keep up to ${MAX_BOOKMARKS} bookmarks. Remove some old ones first.` });
    }
    const snap = {};
    for (const k of SNAP) if (q[k] !== undefined && q[k] !== null) snap[k] = q[k];
    const b = await QuestionBookmark.findOneAndUpdate(
      { userId: req.user.id, key },
      { $set: { examMode: attempt.examMode, subject: q.subject, chapter: q.chapter, q: snap, attemptId: attempt._id, deletedAt: null } },
      { upsert: true, new: true }
    ).lean();
    return res.status(existing && !existing.deletedAt ? 200 : 201).json({ success: true, bookmark: publicBookmark(b) });
  } catch (err) { return next(err); }
};

function listFilter(req, withChapter = true) {
  const filter = { userId: new mongoose.Types.ObjectId(String(req.user.id)), deletedAt: null, examMode: req.user.examMode };
  const subject = str(req.query.subject, 40);
  const chapter = str(req.query.chapter, 120);
  const q = str(req.query.q, 80);
  if (subject) filter.subject = subject;
  if (withChapter && chapter) filter.chapter = chapter;
  if (q) filter.$or = [{ "q.questionText": new RegExp(escapeRe(q), "i") }, { chapter: new RegExp(escapeRe(q), "i") }];
  return filter;
}

export const listBookmarks = async (req, res, next) => {
  try {
    // Old soft-deleted rows (past the undo window) are removed for good.
    await QuestionBookmark.deleteMany({ userId: req.user.id, deletedAt: { $ne: null, $lt: new Date(Date.now() - UNDO_MS) } });
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
    const skip = Math.max(Number.parseInt(req.query.skip, 10) || 0, 0);
    const filter = listFilter(req);
    const [rows, total, chapters] = await Promise.all([
      QuestionBookmark.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      QuestionBookmark.countDocuments(filter),
      QuestionBookmark.aggregate([{ $match: listFilter(req, false) }, { $group: { _id: { s: "$subject", c: "$chapter" }, n: { $sum: 1 } } },
        { $sort: { "_id.s": 1, n: -1 } }]),
    ]);
    res.json({ success: true, total, items: rows.map(publicBookmark),
      chapters: chapters.map((r) => ({ subject: r._id.s, chapter: r._id.c, n: r.n })) });
  } catch (err) { next(err); }
};

// Which questions of this attempt are bookmarked (to show the filled icon).
export const bookmarkedInAttempt = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.attemptId)) return res.json({ success: true, items: [] });
    const rows = await QuestionBookmark.find({ userId: req.user.id, attemptId: req.params.attemptId, deletedAt: null }).select("q.questionId").lean();
    res.json({ success: true, items: rows.map((r) => ({ id: String(r._id), questionId: String(r.q.questionId) })) });
  } catch (err) { next(err); }
};

async function own(req, res, extra = {}) {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ success: false, error: "Not found." }); return null; }
  const b = await QuestionBookmark.findOne({ _id: req.params.id, userId: req.user.id, ...extra });
  if (!b) res.status(404).json({ success: false, error: "Not found." });
  return b;
}

export const removeBookmark = async (req, res, next) => {
  try {
    const b = await own(req, res, { deletedAt: null });
    if (!b) return;
    b.deletedAt = new Date();
    await b.save();
    res.json({ success: true });
  } catch (err) { next(err); }
};

export const restoreBookmark = async (req, res, next) => {
  try {
    const b = await own(req, res, { deletedAt: { $ne: null } });
    if (!b) return;
    b.deletedAt = null;
    await b.save();
    res.json({ success: true, bookmark: publicBookmark(b.toObject()) });
  } catch (err) { next(err); }
};

// "Revise these": check one answer; key + explanation only come back now.
export const checkBookmark = async (req, res, next) => {
  try {
    const b = await own(req, res, { deletedAt: null });
    if (!b) return;
    const correct = isRight(b.q, req.body);
    res.json({ success: true, correct, correctIndex: b.q.correctIndex, answers: b.q.answers ?? [], explanation: b.q.explanation ?? "" });
  } catch (err) { next(err); }
};
