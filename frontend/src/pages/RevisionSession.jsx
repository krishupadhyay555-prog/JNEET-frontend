// ============================================================
//  JNEET+ AI — pages/RevisionSession.jsx  (v3 — exit auto-submits
//  partial progress)
//  FIXED (same root cause as TestAttempt.jsx v3): exiting a
//  revision session previously just navigated to /revision after
//  a plain confirm() — the attempt stayed "in-progress" forever
//  and never counted in WMS/Analytics, even though individual
//  answers were ALREADY being saved question-by-question via
//  /test/:attemptId/answer. Exit now calls the EXISTING
//  handleFinish() (same function "Finish Revision" already uses)
//  instead of a bare navigate — submits localAnswers as-is, so the
//  student sees a result immediately and it correctly counts.
//  Confirm-dialog wording updated to reflect the new behavior.
//  Everything else — instant-feedback flow, skip handling, mode-
//  aware exit destination (v2 fix) — UNCHANGED.
// ============================================================

import { ExplainWithAi } from "../components/tests/ExplainWithAi.jsx";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ReportQuestion } from "../components/tests/ReportQuestion.jsx";
import { BookmarkQuestion } from "../components/tests/BookmarkQuestion.jsx";
import { ArrowLeft, Check, X as XIcon, SkipForward, ChevronRight } from "lucide-react";
import { testApi } from "../api/testApi.js";
import { Spinner } from "../components/ui/Spinner.jsx";
import { ConfirmDialog } from "../components/ui/ConfirmDialog.jsx";
import { PyqBadge, PyqImage, ZoomView } from "../components/tests/CbtQuestion.jsx";
import { MathTex } from "../components/learn/MathTex.jsx";
import { fitW } from "../components/pyq/pyqImage.js";
import toast from "react-hot-toast";

const OPTION_LETTERS = ["A", "B", "C", "D"];
// A typed answer: fill-in-the-blank (words) or a PYQ numerical (a number).
const isTypedQ = (q) => q?.type === "fill_blank" || q?.type === "numeric";

// "____" in a fill-in-the-blank question becomes a visible blank line.
function BlankText({ text }) {
  const parts = String(text).split("____");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && (
            <span aria-label="blank" className="inline-block min-w-[64px] mx-1 border-b-2 border-violet-500 align-baseline">&nbsp;</span>
          )}
        </span>
      ))}
    </>
  );
}

export default function RevisionSession() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [localAnswers, setLocalAnswers] = useState({});
  // Fill-in-the-blank: what the student typed (per question).
  const [typed, setTyped] = useState({});
  const [feedback, setFeedback] = useState({});
  const [answering, setAnswering] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await testApi.getAttempt(attemptId);
        if (cancelled) return;

        const a = res.data.attempt;

        if (a.status === "submitted") {
          navigate(`/test/result/${attemptId}`, { replace: true });
          return;
        }
        if (a.mode !== "revision") {
          navigate(`/test/attempt/${attemptId}`, { replace: true });
          return;
        }

        // Resuming after a refresh: answers already saved on the server come back,
        // and we continue from the first question not answered yet.
        const restored = {};
        const restoredText = {};
        let firstOpen = -1;
        a.questions.forEach((q, i) => {
          if (q.selectedIndex !== null && q.selectedIndex !== undefined) {
            restored[q.questionId] = q.selectedIndex;
            if (isTypedQ(q) && q.textAnswer) restoredText[q.questionId] = q.textAnswer;
          } else if (q.revealed) {
            restored[q.questionId] = null;          // skipped: the answer was already shown
          } else if (firstOpen === -1) firstOpen = i;
        });
        setLocalAnswers(restored);
        setTyped(restoredText);
        setCurrentIndex(firstOpen === -1 ? a.questions.length - 1 : firstOpen);
        setAttempt(a);
      } catch {
        toast.error("Could not load this revision.");
        navigate("/revision", { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [attemptId, navigate]);

  // Already answered (reload, or the reply was lost on a weak network): show the
  // stored feedback, so Next is never stuck.
  const showStored = useCallback((qid, err) => {
    if (err?.response?.data?.code !== "ALREADY_ANSWERED") return false;
    const f = err.response.data.feedback;
    setLocalAnswers((prev) => ({ ...prev, [qid]: f ? f.selectedIndex : prev[qid] ?? null }));
    if (f?.textAnswer) setTyped((prev) => ({ ...prev, [qid]: f.textAnswer }));
    setFeedback((prev) => ({ ...prev, [qid]: f ?? { isCorrect: false, skipped: true, explanation: "" } }));
    return true;
  }, []);

  // A restored answer has no explanation on screen yet: asking again returns
  // 409 ALREADY_ANSWERED with the feedback stored on the server.
  const currentQid = attempt?.questions?.[currentIndex]?.questionId;
  const currentIsBlank = isTypedQ(attempt?.questions?.[currentIndex]);
  const restoredChoice = currentQid !== undefined ? localAnswers[currentQid] : undefined;
  const restoredText = currentQid !== undefined ? typed[currentQid] : undefined;
  const needsFeedback = currentQid !== undefined && restoredChoice !== undefined && !feedback[currentQid];
  useEffect(() => {
    if (!needsFeedback) return undefined;
    let cancelled = false;
    const body = currentIsBlank
      ? { questionId: currentQid, textAnswer: restoredText ?? null }
      : { questionId: currentQid, selectedIndex: restoredChoice };
    testApi.answerQuestion(attemptId, body)
      .then((res) => {
        if (cancelled) return;
        setFeedback((prev) => ({ ...prev, [currentQid]: {
          isCorrect: res.data.isCorrect, correctIndex: res.data.correctIndex,
          correctAnswer: res.data.correctAnswer, explanation: res.data.explanation,
          skipped: currentIsBlank ? !restoredText : restoredChoice === null,
        } }));
      })
      .catch((err) => { if (!cancelled) showStored(currentQid, err); });
    return () => { cancelled = true; };
  }, [needsFeedback, attemptId, currentQid, restoredChoice, restoredText, currentIsBlank, showStored]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <Spinner size={22} className="text-violet-500" />
      </div>
    );
  }

  if (!attempt) return null;

  const questions = attempt.questions;
  const currentQuestion = questions[currentIndex];
  const currentFeedback = feedback[currentQuestion.questionId];
  const isPyq = currentQuestion.source === "pyq";
  const isLast = currentIndex === questions.length - 1;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  const recordAnswer = async (selectedIndex) => {
    if (answering || currentFeedback) return;
    setAnswering(true);
    try {
      const res = await testApi.answerQuestion(attemptId, {
        questionId: currentQuestion.questionId,
        selectedIndex,
      });

      setLocalAnswers((prev) => ({ ...prev, [currentQuestion.questionId]: selectedIndex }));
      setFeedback((prev) => ({
        ...prev,
        [currentQuestion.questionId]: {
          isCorrect: res.data.isCorrect,
          correctIndex: res.data.correctIndex,
          explanation: res.data.explanation,
          skipped: selectedIndex === null,
        },
      }));
    } catch (err) {
      if (!showStored(currentQuestion.questionId, err)) toast.error(err.response?.data?.error || "Could not check this answer.");
    } finally {
      setAnswering(false);
    }
  };

  // Fill-in-the-blank: the server checks the typed answer.
  const recordBlank = async (text) => {
    if (answering || currentFeedback) return;
    const value = typeof text === "string" ? text.trim() : "";
    setAnswering(true);
    try {
      const res = await testApi.answerQuestion(attemptId, {
        questionId: currentQuestion.questionId,
        textAnswer: value || null,
      });
      setLocalAnswers((prev) => ({ ...prev, [currentQuestion.questionId]: res.data.selectedIndex }));
      setFeedback((prev) => ({
        ...prev,
        [currentQuestion.questionId]: {
          isCorrect: res.data.isCorrect,
          correctAnswer: res.data.correctAnswer,
          explanation: res.data.explanation,
          skipped: !value,
        },
      }));
    } catch (err) {
      if (!showStored(currentQuestion.questionId, err)) toast.error(err.response?.data?.error || "Could not check this answer.");
    } finally {
      setAnswering(false);
    }
  };

  const handleFinish = async () => {
    setFinishing(true);
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.questionId,
          selectedIndex: localAnswers[q.questionId] ?? null,
        })),
      };
      await testApi.submit(attemptId, payload);
      navigate(`/test/result/${attemptId}`, { replace: true });
    } catch (err) {
      if (err.response?.status === 409) {
        navigate(`/test/result/${attemptId}`, { replace: true });
      } else {
        toast.error(err.isNetworkError ? "No connection — try again once you're back online." : (err.response?.data?.error || "Could not finish this revision."));
      }
    } finally {
      setFinishing(false);
    }
  };

  const handleExit = () => setConfirmExit(true);

  const goNext = () => {
    if (isLast) {
      handleFinish();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const goPrevious = () => setCurrentIndex((i) => Math.max(0, i - 1));

  return (
    <div className="min-h-screen bg-bg-base text-fg-primary">
      <ConfirmDialog
        open={confirmExit}
        title="Exit this revision?"
        message="Whatever you've answered so far will be submitted and scored — unanswered questions count as unattempted."
        confirmLabel="Submit & exit"
        cancelLabel="Keep going"
        tone="danger"
        busy={finishing}
        onConfirm={() => { setConfirmExit(false); handleFinish(); }}
        onCancel={() => setConfirmExit(false)}
      />
      <nav className="border-b border-bg-border bg-bg-surface/90 backdrop-blur-xl px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={handleExit}
            disabled={finishing}
            className="flex items-center gap-1.5 text-gray-500 hover:text-fg-primary transition p-1.5 rounded-lg hover:bg-bg-hover shrink-0 disabled:opacity-50"
            title="Exit and submit"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{attempt.chapter}</p>
            <p className="text-[10px] text-gray-600">{attempt.subject} · Revision</p>
          </div>
        </div>
        <span className="text-[11px] text-gray-600 shrink-0">
          {currentIndex + 1} of {questions.length}
        </span>
      </nav>

      <div className="h-1 bg-bg-panel">
        <div
          className="h-full bg-violet-600 transition-all duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="max-w-2xl mx-auto px-5 py-6 space-y-5">
        <div key={currentQuestion.questionId} className="animate-fade-up space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-violet-500">
              {currentQuestion.type === "fill_blank" ? "Fill in the blank" : currentQuestion.type === "numeric" ? "Numerical" : "MCQ"}
            </span>
            {isPyq && <PyqBadge label={currentQuestion.pyqLabel} />}
          </div>
          {isPyq && currentQuestion.imageUrl && (
            <div style={{ containerType: "inline-size" }}>
              <PyqImage src={currentQuestion.imageUrl} w={currentQuestion.imageW} refW={currentQuestion.imageW}
                alt={`Question ${currentIndex + 1} (original NTA paper)`} onZoom={setZoom} />
            </div>
          )}
          {isPyq && currentQuestion.figUrl && <PyqImage src={currentQuestion.figUrl} alt="Figure" onZoom={setZoom} />}
          {currentQuestion.questionText && (
          <p className="text-sm leading-relaxed text-fg-primary font-medium">
            {currentQuestion.type === "fill_blank"
              ? <BlankText text={currentQuestion.questionText} />
              : <MathTex>{currentQuestion.questionText}</MathTex>}
          </p>
          )}

          {!isPyq && currentQuestion.imageUrl && (
            <img
              src={currentQuestion.imageUrl}
              alt="Question diagram"
              className="rounded-xl border border-bg-border max-h-64 object-contain"
            />
          )}

          {isTypedQ(currentQuestion) ? (
            <form
              onSubmit={(e) => { e.preventDefault(); recordBlank(typed[currentQuestion.questionId] ?? ""); }}
              className="flex gap-2"
            >
              <label htmlFor="blank-answer" className="sr-only">Your answer</label>
              <input
                id="blank-answer"
                value={typed[currentQuestion.questionId] ?? ""}
                onChange={(e) => setTyped((p) => ({ ...p, [currentQuestion.questionId]: e.target.value }))}
                disabled={!!currentFeedback || answering}
                maxLength={currentQuestion.type === "numeric" ? 12 : 200}
                inputMode={currentQuestion.type === "numeric" ? "decimal" : undefined}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={currentQuestion.type === "numeric" ? "Type the number…" : "Type your answer…"}
                className={`flex-1 min-w-0 rounded-xl border px-4 py-3 text-sm bg-bg-surface text-fg-primary outline-none transition
                  ${currentFeedback
                    ? (currentFeedback.isCorrect ? "border-emerald-600/60 bg-emerald-600/10" : currentFeedback.skipped ? "border-bg-border" : "border-red-500/60 bg-red-500/10")
                    : "border-bg-border focus:border-violet-500"}`}
              />
              {!currentFeedback && (
                <button
                  type="submit"
                  disabled={answering || !(typed[currentQuestion.questionId] ?? "").trim()}
                  className="rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold px-4 transition"
                >
                  {answering ? "Checking…" : "Check"}
                </button>
              )}
            </form>
          ) : (
          <div className={currentQuestion.optionsInImage ? "grid grid-cols-4 gap-2" : "space-y-2"} style={isPyq ? { containerType: "inline-size" } : undefined}>
            {(currentQuestion.optionsInImage ? ["", "", "", ""] : currentQuestion.options).map((opt, idx) => {
              const selected = localAnswers[currentQuestion.questionId] === idx;
              const isCorrectOption = currentFeedback && idx === currentFeedback.correctIndex;
              const isWrongSelected = currentFeedback && selected && !currentFeedback.isCorrect;

              let stateClasses = "border-bg-border hover:border-violet-600/40 hover:bg-bg-hover";
              if (currentFeedback) {
                if (isCorrectOption) {
                  stateClasses = "border-emerald-600/60 bg-emerald-600/10";
                } else if (isWrongSelected) {
                  stateClasses = "border-red-500/60 bg-red-500/10";
                } else {
                  stateClasses = "border-bg-border opacity-60";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => recordAnswer(idx)}
                  disabled={!!currentFeedback || answering}
                  className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl border
                    transition-all duration-150 text-sm ${stateClasses}
                    ${!currentFeedback && !answering ? "cursor-pointer" : "cursor-default"}`}
                >
                  <span className="w-6 h-6 rounded-full bg-bg-panel border border-bg-border
                    flex items-center justify-center text-[11px] font-bold shrink-0">
                    {isPyq ? idx + 1 : OPTION_LETTERS[idx]}
                  </span>
                  {!currentQuestion.optionsInImage && (
                    <span className="flex-1 min-w-0 text-fg-primary">
                      {isPyq && currentQuestion.optionImages?.[idx] ? (
                        <span className="inline-block max-w-full bg-white rounded p-1">
                          <img src={currentQuestion.optionImages[idx]} alt={`Option ${idx + 1}`} loading="lazy" className="block h-auto max-w-full"
                            style={currentQuestion.imageW && currentQuestion.optionImageW?.[idx] ? { width: fitW(currentQuestion.optionImageW[idx], currentQuestion.imageW) } : undefined} />
                        </span>
                      ) : <MathTex>{opt}</MathTex>}
                    </span>
                  )}
                  {currentFeedback && isCorrectOption && (
                    <Check size={16} className="text-emerald-600 shrink-0" />
                  )}
                  {currentFeedback && isWrongSelected && (
                    <XIcon size={16} className="text-red-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
          )}

          {!currentFeedback && (
            <button
              onClick={() => (isTypedQ(currentQuestion) ? recordBlank(null) : recordAnswer(null))}
              disabled={answering}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-fg-primary
                transition disabled:opacity-50 px-3 py-2 rounded-lg hover:bg-bg-hover"
            >
              <SkipForward size={13} />
              {answering ? "Checking..." : "Skip this question"}
            </button>
          )}

          {currentFeedback && (
            <div className="animate-fade-up space-y-2">
              <p className={`text-xs font-semibold ${
                currentFeedback.skipped
                  ? "text-gray-600"
                  : currentFeedback.isCorrect
                    ? "text-emerald-600"
                    : "text-red-500"
              }`}>
                {currentFeedback.skipped
                  ? "You skipped this question."
                  : currentFeedback.isCorrect
                    ? "Correct!"
                    : "Not quite."}
              </p>
              {isTypedQ(currentQuestion) && currentFeedback.correctAnswer && (
                <p className="text-sm text-fg-primary">
                  {isPyq ? "NTA's answer" : "Answer"}: <span className="font-semibold text-emerald-600">{currentFeedback.correctAnswer}</span>
                </p>
              )}
              {isPyq && !currentFeedback.explanation && (
                <>
                  <p className="text-[11px] text-gray-600">Answer from NTA&apos;s final answer key.</p>
                  <ExplainWithAi key={currentQuestion.questionId} questionId={currentQuestion.questionId} />
                </>
              )}
              {currentFeedback.explanation && (
                <div className="bg-bg-panel border border-bg-border rounded-xl p-3.5">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <MathTex>{currentFeedback.explanation}</MathTex>
                  </p>
                </div>
              )}
            </div>
          )}
          <ZoomView src={zoom} onClose={() => setZoom(null)} />
          {currentFeedback && <BookmarkQuestion key={`b-${currentQuestion.questionId}`} attemptId={attemptId} questionId={currentQuestion.questionId} />}
          <ReportQuestion key={`r-${currentQuestion.questionId}`} attemptId={attemptId} questionId={currentQuestion.questionId} />
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={goPrevious}
            disabled={currentIndex === 0}
            className="flex items-center gap-1.5 bg-bg-panel border border-bg-border disabled:opacity-40
              disabled:cursor-not-allowed text-fg-primary text-xs font-semibold px-4 py-2.5 rounded-xl
              hover:border-violet-600/40 transition-all duration-150"
          >
            Previous
          </button>

          <button
            onClick={goNext}
            disabled={!currentFeedback || finishing}
            className="flex-1 flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-500
              disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2.5 rounded-xl
              transition-all duration-150 active:scale-[0.98]"
          >
            {isLast
              ? (finishing ? "Finishing..." : "Finish Revision")
              : (<>Next <ChevronRight size={14} /></>)
            }
          </button>
        </div>
      </div>
    </div>
  );
}