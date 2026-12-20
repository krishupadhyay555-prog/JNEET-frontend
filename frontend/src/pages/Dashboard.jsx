// ============================================================
//  JNEET+ AI — pages/Dashboard.jsx  (v8 — Aaj ka plan + OneShot)
//  v8: "Aaj ka plan" card (last-chat recap, today's OneShot, Revision)
//      and a OneShot feature tile.
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { InviteFriends } from "../components/dashboard/InviteFriends.jsx";
import { ExamCountdown } from "../components/dashboard/ExamCountdown.jsx";
import { TargetExamModal } from "../components/dashboard/TargetExamModal.jsx";
import { QuoteOfDay } from "../components/dashboard/QuoteOfDay.jsx";
import { ProfileMenu } from "../components/ProfileMenu.jsx";
import { ConfirmDialog } from "../components/ui/ConfirmDialog.jsx";
import { getTargetExam } from "../config/targetExams.js";
import { testApi, mistakesApi } from "../api/testApi.js";
import { notesApi } from "../api/notesApi.js";
import { oneshotApi } from "../api/learnApi.js";
import { useRecap } from "../hooks/useRecap.js";
import { TodayPlan } from "../components/dashboard/TodayPlan.jsx";
import { GrowthCoach } from "../components/dashboard/GrowthCoach.jsx";
import { ExtendBanner } from "../components/payments/ExtendBanner.jsx";
import { planFromUser } from "../utils/planState.js";
import toast from "react-hot-toast";
import {
  RefreshCw, ClipboardList, BarChart3, TrendingUp, StickyNote,
  ChevronRight, MessageCircle, BookOpen, FileText, Trophy, BookX, Gauge } from "lucide-react";

function formatRelative(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
  }
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function FeatureCard({ icon, iconBg, title, desc, available, onClick }) {
  return (
    <button
      type="button"
      onClick={available ? onClick : undefined}
      disabled={!available}
      className={`relative w-full text-left bg-bg-card border rounded-2xl p-5 flex items-center gap-4 transition group
        active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50
        ${available
          ? "border-bg-border hover:border-violet-600/40 hover:-translate-y-0.5 hover:shadow-card cursor-pointer"
          : "border-bg-border/50 opacity-40 cursor-not-allowed select-none"
        }`}
    >
      {available && (
        <ChevronRight
          size={15}
          className="absolute top-4 right-4 text-gray-600 group-hover:text-violet-500 transition"
        />
      )}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition duration-150 ${iconBg}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0 pr-4">
        <p className="font-semibold text-sm text-fg-primary mb-0.5">{title}</p>
        <p className="text-xs text-gray-600">{desc}</p>
      </div>
    </button>
  );
}

export default function Dashboard() {
  const { user, examMode, updateTargetExam, switchExamMode } = useAuth();
  const [mistakes, setMistakes] = useState(null);
  useEffect(() => {
    let off = false;
    mistakesApi.summary().then(({ data }) => { if (!off) setMistakes(data); }).catch(() => {});
    return () => { off = true; };
  }, [examMode]);
  const navigate = useNavigate();
  const [targetModalOpen, setTargetModalOpen] = useState(
    !!user && !user.targetExam && !user.targetExamPromptDismissed
  );

  const isNewAccount = !user?.lastLogin;
  const found = getTargetExam(user?.targetExam);
  const selectedTarget = found && found.examMode === examMode ? found : null;

  const [lastTestAt, setLastTestAt]         = useState(undefined);
  const [lastRevisionAt, setLastRevisionAt] = useState(undefined);
  const [notesCount, setNotesCount]         = useState(undefined);
  const [oneshots, setOneshots]             = useState([]);
  const { recap, start: startRecap, starting: recapStarting } = useRecap(examMode);

  useEffect(() => {
    let cancelled = false;
    setLastTestAt(undefined);       // switching exams: show neutral text until this exam's data arrives
    setLastRevisionAt(undefined);

    testApi.getHistory()
      .then((res) => {
        if (cancelled) return;
        const attempts = res.data.attempts ?? [];
        const lastTest     = attempts.find((a) => a.mode === "test");
        const lastRevision = attempts.find((a) => a.mode === "revision");
        setLastTestAt(lastTest?.submittedAt ?? null);
        setLastRevisionAt(lastRevision?.submittedAt ?? null);
      })
      .catch(() => {
        if (!cancelled) {
          setLastTestAt(null);
          setLastRevisionAt(null);
        }
      });

    notesApi.list()
      .then((res) => {
        if (!cancelled) setNotesCount((res.data.notes ?? []).length);
      })
      .catch(() => {
        if (!cancelled) setNotesCount(null);
      });

    setOneshots([]);
    oneshotApi.list()
      .then((res) => { if (!cancelled) setOneshots(res.data.chapters ?? []); })
      .catch(() => { if (!cancelled) setOneshots([]); });

    return () => { cancelled = true; };
  }, [examMode]);

  // NEET <-> JEE: nothing is deleted — each exam keeps its own chats, tests and progress.
  const [pendingMode, setPendingMode] = useState(null);
  const [switching, setSwitching] = useState(false);

  const confirmModeSwitch = async () => {
    if (!pendingMode) return;
    setSwitching(true);
    try {
      await switchExamMode(pendingMode);
      toast.success(`Switched to ${pendingMode} mode`);
      setPendingMode(null);
      setTargetModalOpen(true);            // ask which exam they are targeting now
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not switch exam mode. Please try again.");
    } finally {
      setSwitching(false);
    }
  };

  const handleModeSwitch = (mode) => {
    if (mode !== examMode) setPendingMode(mode);
  };

  const handleTargetSave = async (targetExam, dismissed = true) => {
    await updateTargetExam(targetExam, dismissed);
    if (targetExam) toast.success("Target exam updated");
  };

  const revisionDesc = lastRevisionAt === undefined
    ? "Chapter-wise practice with instant feedback"
    : lastRevisionAt
      ? `Last done: ${formatRelative(lastRevisionAt)}`
      : "Not started yet";

  const testDesc = lastTestAt === undefined
    ? "Full exam-pattern test, instant scoring"
    : lastTestAt
      ? `Last given: ${formatRelative(lastTestAt)}`
      : "Not attempted yet";

  const notesDesc = notesCount === undefined
    ? "Your saved formulas and concepts"
    : notesCount > 0
      ? `${notesCount} note${notesCount === 1 ? "" : "s"} saved`
      : "No notes yet";

  const oneshotDesc = oneshots.length
    ? `${oneshots.length} chapter${oneshots.length === 1 ? "" : "s"} — summary, formulas, examples`
    : "Chapter summary, formulas & solved examples";

  const features = [
    {
      icon: <BookOpen size={20} className="text-amber-600" />,
      iconBg: "bg-amber-500/10",
      title: "OneShot",
      desc: oneshotDesc,
      available: true,
      onClick: () => navigate("/oneshot"),
    },
    {
      icon: <FileText size={20} className="text-violet-500" />,
      iconBg: "bg-violet-500/10",
      title: "PYQs",
      desc: "Official previous-year papers — year & shift wise, with answers",
      available: true,
      onClick: () => navigate("/pyq"),
    },
    {
      icon: <RefreshCw size={20} className="text-teal-500" />,
      iconBg: "bg-teal-500/10",
      title: "Revision",
      desc: revisionDesc,
      available: true,
      onClick: () => navigate("/revision"),
    },
    {
      icon: <Gauge size={20} className="text-indigo-500" />,
      iconBg: "bg-indigo-500/10",
      title: "Rank Predictor",
      desc: `Marks or percentile → your expected ${examMode === "NEET" ? "NEET" : "JEE Main"} All-India Rank`,
      available: true,
      onClick: () => navigate(examMode === "NEET" ? "/neet-rank-predictor" : "/jee-main-rank-predictor"),
    },
    {
      icon: <BookX size={20} className="text-red-500" />,
      iconBg: "bg-red-500/10",
      title: "Mistake Notebook",
      desc: mistakes == null ? "Your wrong answers, back for revision at the right time"
        : mistakes.due ? `${mistakes.due} due for revision today` : mistakes.open ? `${mistakes.open} open · nothing due today` : "Empty — take a test to fill it",
      available: true,
      onClick: () => navigate("/mistakes"),
    },
    {
      icon: <Trophy size={20} className="text-amber-500" />,
      iconBg: "bg-amber-500/10",
      title: "All-India Mock",
      desc: "Every Sunday · same paper for all · your All-India rank",
      available: true,
      onClick: () => navigate("/all-india"),
    },
    {
      icon: <ClipboardList size={20} className="text-blue-500" />,
      iconBg: "bg-blue-500/10",
      title: "Mock Tests",
      desc: testDesc,
      available: true,
      onClick: () => navigate("/tests"),
    },
    {
      icon: <BarChart3 size={20} className="text-purple-500" />,
      iconBg: "bg-purple-500/10",
      title: "WMS Tracker",
      desc: "Weak / Medium / Strong topic analysis",
      available: true,
      onClick: () => navigate("/wms"),
    },
    {
      icon: <TrendingUp size={20} className="text-indigo-500" />,
      iconBg: "bg-indigo-500/10",
      title: "Analytics",
      desc: "Score trends, streaks & activity history",
      available: true,
      onClick: () => navigate("/analytics"),
    },
    {
      icon: <StickyNote size={20} className="text-pink-500" />,
      iconBg: "bg-pink-500/10",
      title: "Notes",
      desc: notesDesc,
      available: true,
      onClick: () => navigate("/notes"),
    },
  ];

  return (
    <div className="min-h-screen bg-bg-base text-fg-primary">
      <ConfirmDialog
        open={!!pendingMode}
        title={`Switch to ${pendingMode} mode?`}
        message={`Your ${examMode} chats, tests and progress are kept safe — you'll see them again whenever you switch back. Revision, mock tests and the AI mentor will now follow ${pendingMode}. ${user?.plan && user.plan !== "free" ? `Your paid plan is for ${user.planExam ?? examMode}.` : "You can switch exams once a week."}`}
        confirmLabel={`Switch to ${pendingMode}`}
        busy={switching}
        onConfirm={confirmModeSwitch}
        onCancel={() => setPendingMode(null)}
      />

      <TargetExamModal
        key={examMode}
        user={user}
        open={targetModalOpen}
        allowLater={!isNewAccount}
        onClose={() => setTargetModalOpen(false)}
        onSave={handleTargetSave}
      />

      <nav className="border-b border-bg-border bg-bg-surface px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg overflow-hidden shadow-glow-sm">
            <img
              src="/icon-192.png"
              alt="JNEET+ AI"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-bold text-sm tracking-wide gradient-text">JNEET+ AI</span>
        </div>

        <ProfileMenu />
      </nav>

      <div className="max-w-3xl mx-auto px-5 py-8 pb-28 animate-fade-up">
        <div className="mb-7">
          <h1 className="text-2xl font-bold mb-0.5 tracking-tight">
            Hi, {user?.name?.split(" ")[0] ?? "Student"}!
          </h1>
          <p className="text-gray-600 text-sm">
            What do you want to study today? Let's start your {examMode} preparation.
          </p>
        </div>
        <div className="mb-5 empty:hidden"><ExtendBanner {...planFromUser(user)} /></div>

        <div className="mb-5">
          <QuoteOfDay />
        </div>

        <div className="bg-bg-card border border-bg-border rounded-2xl p-5 mb-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <p className="text-[10px] text-gray-700 font-medium uppercase tracking-widest">
              Exam Settings
            </p>
            <button
              type="button"
              onClick={() => setTargetModalOpen(true)}
              className="tap-target text-[11px] link-accent font-medium transition"
            >
              Change Target Exam
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {["NEET", "JEE"].map((mode) => (
              <button
                key={mode}
                aria-pressed={examMode === mode}
                onClick={() => handleModeSwitch(mode)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition active:scale-[0.97]
                  ${examMode === mode
                    ? "bg-violet-600 text-white shadow-glow-sm"
                    : "bg-bg-panel border border-bg-border text-gray-500 hover:border-violet-600/40 hover:text-fg-primary"
                  }`}
              >
                {mode} Mode
                {examMode === mode && (
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </button>
            ))}

            <div className="px-4 py-2.5 rounded-xl bg-bg-panel border border-bg-border text-sm">
              <span className="text-gray-600 mr-2">Target:</span>
              <span className="text-fg-primary font-semibold">
                {selectedTarget?.label ?? "Not selected"}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <ExamCountdown
            targetExam={user?.targetExam}
            examMode={examMode}
            onChangeTarget={() => setTargetModalOpen(true)}
          />
        </div>

        <TodayPlan
          recap={recap}
          recapStarting={recapStarting}
          onStartRecap={startRecap}
          oneshots={oneshots}
          onOpenOneShot={(slug) => navigate(`/oneshot/${slug}`)}
          revisionSub={lastRevisionAt
            ? `Last revision: ${formatRelative(lastRevisionAt)} · do one more chapter`
            : "Pick a chapter — MCQs + fill in the blanks"}
          onOpenRevision={() => navigate("/revision")}
        />

        <div className="mb-6">
          <GrowthCoach />
        </div>

        <p className="text-[10px] text-gray-700 uppercase tracking-widest mb-3 font-medium">
          Features
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>

        {/* Founder 12 Dec: invite card sits at the very bottom, not mid-dashboard. */}
        <div className="mt-6 mb-20">
          <InviteFriends examMode={examMode} />
        </div>
      </div>

      <button
        onClick={() => navigate("/ask")}
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 flex items-center gap-2
          bg-bg-card border border-bg-border hover:border-violet-600/50 text-fg-primary
          px-5 py-3.5 rounded-full shadow-card transition-all duration-150
          active:scale-95 hover:-translate-y-0.5 z-20"
      >
        <MessageCircle size={17} className="text-violet-500" />
        <span className="text-sm font-medium">Ask AI Mentor</span>
      </button>
    </div>
  );
}