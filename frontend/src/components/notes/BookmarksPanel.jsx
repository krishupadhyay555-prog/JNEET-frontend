// ============================================================
//  JNEET+ AI — components/notes/BookmarksPanel.jsx
//  Notes → Bookmarks: questions saved from test reviews / revision.
//  Search, subject + chapter filter, open the source test, remove with
//  Undo, and "Revise these" (a quick session over what's on screen).
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Bookmark, ExternalLink, RotateCcw, Search, Trash2, X } from "lucide-react";
import { bookmarksApi } from "../../api/bookmarksApi.js";
import { MathTex } from "../learn/MathTex.jsx";
import { BookmarkRevise } from "./BookmarkRevise.jsx";

const REVISE_MAX = 20;

export function BookmarksPanel({ onRevising }) {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [revising, setRevising] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    let off = false;
    bookmarksApi.list({ ...(debounced ? { q: debounced } : {}), ...(subject ? { subject } : {}), ...(chapter ? { chapter } : {}), limit: 100 })
      .then((r) => { if (!off) { setData(r.data); setFailed(false); } })
      .catch(() => { if (!off) setFailed(true); });
    return () => { off = true; };
  }, [debounced, subject, chapter, reload]);
  useEffect(() => { onRevising?.(Boolean(revising)); }, [revising, onRevising]);

  const subjects = useMemo(() => [...new Set((data?.chapters ?? []).map((c) => c.subject))], [data]);
  const chapters = useMemo(() => (data?.chapters ?? []).filter((c) => !subject || c.subject === subject), [data, subject]);

  // Optimistic remove; Undo restores the same bookmark on the server.
  const remove = useCallback(async (b) => {
    setData((d) => ({ ...d, total: d.total - 1, items: d.items.filter((x) => x.id !== b.id) }));
    try {
      await bookmarksApi.remove(b.id);
      toast((t) => (
        <span className="flex items-center gap-3 text-sm">Bookmark removed.
          <button type="button" className="font-semibold underline min-h-[44px]" onClick={async () => {
            toast.dismiss(t.id);
            await bookmarksApi.restore(b.id).catch(() => toast.error("Could not undo. Try again."));
            setReload((n) => n + 1);
          }}>Undo</button>
        </span>
      ), { duration: 6000 });
    } catch {
      toast.error("Couldn't remove it. Try again.");
      setReload((n) => n + 1);
    }
  }, []);

  if (revising) {
    return (
      <div className="space-y-2">
        <button type="button" onClick={() => setRevising(null)} className="min-h-[44px] text-xs font-semibold text-gray-600 hover:text-fg-primary">← Back to bookmarks</button>
        <BookmarkRevise items={revising} onDone={(right) => { setRevising(null); toast.success(`Done — ${right} of ${revising.length} right.`); }} />
      </div>
    );
  }

  const items = data?.items ?? [];
  const filtered = Boolean(debounced || subject || chapter);
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookmarked questions…" aria-label="Search bookmarks"
          className="w-full min-h-[44px] bg-bg-panel border border-bg-border rounded-xl pl-10 pr-10 text-sm text-fg-primary placeholder-gray-500 focus:outline-none focus:border-violet-500/50" />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search"
            className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-gray-500 hover:text-fg-primary"><X size={14} /></button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select value={subject} onChange={(e) => { setSubject(e.target.value); setChapter(""); }} aria-label="Subject"
          className="min-h-[44px] min-w-0 rounded-xl border border-bg-border bg-bg-card text-xs px-2">
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Chapter"
          className="min-h-[44px] min-w-0 rounded-xl border border-bg-border bg-bg-card text-xs px-2">
          <option value="">All chapters</option>
          {chapters.map((c) => <option key={`${c.subject}|${c.chapter}`} value={c.chapter}>{c.chapter} ({c.n})</option>)}
        </select>
      </div>

      {items.length > 0 && (
        <button type="button" onClick={() => setRevising(items.slice(0, REVISE_MAX))}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition active:scale-[0.99]">
          <RotateCcw size={15} /> Revise these ({Math.min(items.length, REVISE_MAX)})
        </button>
      )}

      {!data && failed ? (
        <div className="text-center py-10 space-y-3">
          <p className="text-sm text-gray-600">Couldn&apos;t load your bookmarks. Please check your internet.</p>
          <button type="button" onClick={() => setReload((n) => n + 1)} className="min-h-[44px] px-5 rounded-xl bg-violet-600 text-white text-sm font-semibold">Try again</button>
        </div>
      ) : !data ? (
        <div className="space-y-2.5">{[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-xl skeleton" />)}</div>
      ) : items.length === 0 ? (
        <div className="text-center pt-12 px-4">
          <Bookmark size={26} className="text-gray-700 mx-auto mb-3" />
          <p className="text-sm text-gray-600 leading-relaxed">
            {filtered ? "No bookmarks match this search." : "No bookmarks yet. After a test or revision, tap “Bookmark” on any question to save it here."}
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((b) => (
            <li key={b.id} className="glass-panel rounded-xl p-3 flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-gray-600">{b.subject} · {b.chapter}{b.q.pyqLabel ? ` · PYQ ${b.q.pyqLabel}` : ""}</p>
                <p className="text-sm line-clamp-2"><MathTex>{b.q.questionText || "Official NTA question (image)"}</MathTex></p>
              </div>
              {b.attemptId && (
                <Link to={`/test/result/${b.attemptId}`} aria-label="Open the test this came from" title="Open source test"
                  className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg text-gray-600 hover:text-fg-primary hover:bg-bg-hover"><ExternalLink size={15} /></Link>
              )}
              <button type="button" onClick={() => remove(b)} aria-label="Remove bookmark" title="Remove"
                className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg text-gray-600 hover:text-red-500 hover:bg-red-500/10"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
      {data && data.total > items.length && <p className="text-[11px] text-gray-600 text-center">Showing the newest {items.length} of {data.total}. Use search or filters to find older ones.</p>}
    </div>
  );
}
