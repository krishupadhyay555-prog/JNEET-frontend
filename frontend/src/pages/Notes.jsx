// ============================================================
//  JNEET+ AI — pages/Notes.jsx  (v4 — right-click open bug fixed)
//  FIXED (same root cause as SessionItem.jsx): right-click fires
//  pointerdown(button=2) → contextmenu → pointerup, in that order.
//  handlePointerUp had no check for WHICH button was pressed, so
//  it fired onOpen() unconditionally on every right-click too —
//  the note would open right after the context menu appeared.
//  Added isPrimaryButtonRef, set in pointerdown, checked in
//  pointerup — onOpen now only fires after a genuine left-
//  click/tap, never after a right-click.
//  Everything else — search, tag, context menu items, editor,
//  save/delete flow — UNCHANGED from v3.
// ============================================================

import { relativeDay } from "../utils/istDay.js";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BookmarksPanel } from "../components/notes/BookmarksPanel.jsx";
import { ProfileMenu } from "../components/ProfileMenu.jsx";
import { ContextMenu } from "../components/ui/ContextMenu.jsx";
import { notesApi, pendingCount, flushOutbox } from "../api/notesApi.js";
import toast from "react-hot-toast";
import {
  ArrowLeft, Search, Plus, X, Trash2, Edit3, Loader2, StickyNote,
} from "lucide-react";


const LONG_PRESS_MS = 500;
const MOVE_CANCEL_PX = 10;

function NoteCard({ note, index, onOpen, onRequestMenu }) {
  const pressTimer = useRef(null);
  const startPos = useRef({ x: 0, y: 0 });
  const longPressFired = useRef(false);
  const isPrimaryButtonRef = useRef(true);

  const clearTimer = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const handlePointerDown = (e) => {
    // Touch events report e.button === 0 or undefined — only a
    // real right/middle mouse click sets this to non-zero, so
    // long-press (touch) is untouched while right-clicks are
    // correctly flagged.
    isPrimaryButtonRef.current = e.button === undefined || e.button === 0;
    if (!isPrimaryButtonRef.current) return; // right/middle click — onContextMenu handles it, don't arm the timer

    longPressFired.current = false;
    startPos.current = { x: e.clientX, y: e.clientY };
    pressTimer.current = setTimeout(() => {
      longPressFired.current = true;
      onRequestMenu(note, e.clientX, e.clientY);
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (e) => {
    const dx = Math.abs(e.clientX - startPos.current.x);
    const dy = Math.abs(e.clientY - startPos.current.y);
    if (dx > MOVE_CANCEL_PX || dy > MOVE_CANCEL_PX) clearTimer();
  };

  const handlePointerUp = () => {
    clearTimer();
    // FIX: only open the note on a genuine left-click/tap that
    // wasn't a long-press — never on a right-click's trailing
    // pointerup event.
    if (isPrimaryButtonRef.current && !longPressFired.current) {
      onOpen(note._id);
    }
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    clearTimer();
    onRequestMenu(note, e.clientX, e.clientY);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={clearTimer}
      onContextMenu={handleContextMenu}
      style={{ animationDelay: `${index * 30}ms`, animationFillMode: "backwards" }}
      className="animate-fade-up w-full text-left bg-bg-card border border-bg-border
        hover:border-violet-600/40 hover:bg-bg-hover rounded-xl px-4 py-3.5
        transition-all duration-150 cursor-pointer select-none"
    >
      <p
        className="text-sm text-fg-primary font-medium leading-snug"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {note.preview}
      </p>
      <div className="flex items-center gap-2 mt-2">
        {note.tag && (
          <span className="text-[10px] bg-violet-600/10 text-violet-600 border border-violet-600/25 px-2 py-0.5 rounded-full font-medium">
            {note.tag}
          </span>
        )}
        <span className="text-[11px] text-gray-600">{relativeDay(note.updatedAt)}</span>
      </div>
    </div>
  );
}

function Tabs({ tab, onChange }) {
  return (
    <div role="tablist" aria-label="Notes or bookmarks" className="grid grid-cols-2 gap-1 p-1 mb-4 rounded-xl bg-bg-panel border border-bg-border">
      {[["notes", "Notes"], ["bookmarks", "Bookmarks"]].map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onChange(id)}
          className={`min-h-[40px] rounded-lg text-sm font-semibold transition ${tab === id ? "bg-bg-card text-fg-primary shadow-sm" : "text-gray-600 hover:text-fg-primary"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Notes() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "bookmarks" ? "bookmarks" : "notes";
  const setTab = (t) => setParams(t === "bookmarks" ? { tab: "bookmarks" } : {}, { replace: true });
  const [tagFilter, setTagFilter] = useState("");
  const [revisingBookmarks, setRevisingBookmarks] = useState(false);
  // Deletes wait a few seconds so "Undo" can cancel them (nothing is sent until then).
  const pendingDeletes = useRef(new Map());

  const [offline, setOffline] = useState(false);   // showing the on-device copy
  const [pending, setPending] = useState(0);       // changes waiting to sync
  const [notes, setNotes]     = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching]     = useState(false);
  const debounceRef = useRef(null);

  const [menu, setMenu] = useState(null); // { note, x, y } | null

  const [view, setView]               = useState("list"); // "list" | "editor"
  const [activeNoteId, setActiveNoteId] = useState(null); // null = creating a new note
  const [editContent, setEditContent] = useState("");
  const [editTag, setEditTag]         = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);

  const loadNotes = useCallback(async (q) => {
    try {
      const res = await notesApi.list(q?.trim() || undefined);
      setNotes(res.data.notes ?? []);
      setOffline(!!res.data.offline);
      setPending(await pendingCount());
    } catch {
      toast.error("Couldn't load your notes. Try again.");
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, []);

  // Reflect connectivity + sync status live.
  useEffect(() => {
    const refresh = async () => setPending(await pendingCount());
    const goOnline = async () => { await flushOutbox(); loadNotes(); };
    const goOffline = () => setOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    window.addEventListener("jneet:notes-pending", refresh);
    window.addEventListener("jneet:notes-synced", refresh);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("jneet:notes-pending", refresh);
      window.removeEventListener("jneet:notes-synced", refresh);
    };
  }, [loadNotes]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!searchQuery.trim()) {
      setSearching(false);
      loadNotes();
      return;
    }
    setSearching(true);
    debounceRef.current = setTimeout(() => loadNotes(searchQuery), 350);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Only the note opened last may fill the editor (a slow reply for A must not land in B).
  const openReq = useRef(0);
  const viewRef = useRef(view);
  useEffect(() => { viewRef.current = view; }, [view]);

  const openNew = () => {
    openReq.current += 1;
    setEditLoading(false);
    setActiveNoteId(null);
    setEditContent("");
    setEditTag("");
    setView("editor");
  };

  const openNote = async (id) => {
    const req = ++openReq.current;
    setActiveNoteId(id);
    setView("editor");
    setEditLoading(true);
    try {
      const res = await notesApi.get(id);
      if (req !== openReq.current) return;
      setEditContent(res.data.note.content);
      setEditTag(res.data.note.tag || "");
    } catch (err) {
      if (req !== openReq.current) return;
      toast.error(err?.isNetworkError ? "This note isn't saved on this device yet. Open it once while online." : "Couldn't open this note.");
      setView("list");
    } finally {
      if (req === openReq.current) setEditLoading(false);
    }
  };

  const closeEditor = () => {
    openReq.current += 1;
    viewRef.current = "list";
    setView("list");
    setActiveNoteId(null);
  };

  const handleSave = async () => {
    if (!editContent.trim()) {
      toast.error("Write something before saving.");
      return;
    }
    setSaving(true);
    // Optimistic: the list shows the change at once; the server answer replaces it.
    const id = activeNoteId;
    const draft = { content: editContent, tag: editTag };
    const preview = { _id: id ?? `tmp-${Date.now()}`, ...draft, preview: draft.content.split("\n").find((l) => l.trim()) || draft.content, updatedAt: new Date().toISOString() };
    const before = notes;
    setNotes((list) => [preview, ...list.filter((n) => n._id !== id)]);
    closeEditor();
    try {
      const res = id ? await notesApi.update(id, draft) : await notesApi.create(draft);
      toast.success(res.data.offline ? "Saved on this device — will sync when you're online" : "Note saved");
      loadNotes(searchQuery);
    } catch (err) {
      setNotes(before);
      // Never lose what was typed: put it back in the editor (or offer it, if another note is open now).
      const reopen = () => { openReq.current += 1; setEditLoading(false); setActiveNoteId(id); setEditContent(draft.content); setEditTag(draft.tag); setView("editor"); };
      const msg = err?.response?.data?.error || "Couldn't save this note. Try again.";
      if (viewRef.current === "list") { reopen(); toast.error(msg); }
      else toast.error((t) => <span>{msg} <button type="button" className="font-semibold underline min-h-[40px]" onClick={() => { toast.dismiss(t.id); reopen(); }}>Open it again</button></span>, { duration: 20000 });
    } finally {
      setSaving(false);
    }
  };

  const commitDelete = useCallback(async (noteId) => {
    const p = pendingDeletes.current.get(noteId);
    if (!p) return;
    pendingDeletes.current.delete(noteId);
    clearTimeout(p.timer);
    try {
      await notesApi.remove(noteId);
    } catch {
      toast.error("Couldn't delete this note. It's back in your list.");
      loadNotes();
    }
  }, [loadNotes]);

  // Leaving the page sends any delete still waiting for its Undo window.
  useEffect(() => () => { for (const id of [...pendingDeletes.current.keys()]) commitDelete(id); }, [commitDelete]);

  const deleteWithUndo = (noteId) => {
    const note = notes.find((n) => n._id === noteId);
    setNotes((list) => list.filter((n) => n._id !== noteId));
    const timer = setTimeout(() => commitDelete(noteId), 6000);
    pendingDeletes.current.set(noteId, { timer, note });
    toast((t) => (
      <span className="flex items-center gap-3 text-sm">Note deleted.
        <button type="button" className="font-semibold underline min-h-[44px]" onClick={() => {
          toast.dismiss(t.id);
          const p = pendingDeletes.current.get(noteId);
          if (!p) return;
          clearTimeout(p.timer);
          pendingDeletes.current.delete(noteId);
          if (p.note) setNotes((list) => [...list, p.note].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
        }}>Undo</button>
      </span>
    ), { duration: 6000 });
  };

  const handleDelete = () => {
    if (!activeNoteId) return;
    setDeleting(true);
    deleteWithUndo(activeNoteId);
    closeEditor();
    setDeleting(false);
  };

  const handleQuickDelete = (noteId) => deleteWithUndo(noteId);

  const tags = useMemo(() => [...new Set(notes.map((n) => (n.tag || "").trim()).filter(Boolean))].sort(), [notes]);
  const shownNotes = tagFilter ? notes.filter((n) => (n.tag || "").trim() === tagFilter) : notes;

  return (
    <div className="min-h-screen bg-bg-base text-fg-primary">
      <nav className="border-b border-bg-border bg-bg-surface px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => (view === "editor" ? closeEditor() : navigate("/dashboard"))}
            aria-label="Back" title="Back"
            className="text-gray-600 hover:text-fg-primary transition p-1 rounded-lg hover:bg-bg-hover"
          >
            <ArrowLeft size={17} />
          </button>
          <span className="font-bold text-sm tracking-wide">
            {view === "editor" ? (activeNoteId ? "Edit Note" : "New Note") : "Notes & Bookmarks"}
          </span>
        </div>
        <ProfileMenu />
      </nav>

      {(offline || pending > 0) && (
        <div role="status" className="flex items-center justify-center gap-2 px-4 py-2 text-xs bg-amber-500/10 text-amber-600 border-b border-amber-500/20 animate-fade-up">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400" />
          {offline ? "You're offline — your notes are available and changes will sync automatically." : "Syncing your changes…"}
          {pending > 0 ? ` (${pending} pending)` : ""}
        </div>
      )}

      {view === "list" && tab === "bookmarks" ? (
        <div className="max-w-2xl mx-auto px-5 py-6 animate-fade-up">
          {!revisingBookmarks && <Tabs tab={tab} onChange={setTab} />}
          <BookmarksPanel onRevising={setRevisingBookmarks} />
        </div>
      ) : view === "list" ? (
        <div className="max-w-2xl mx-auto px-5 py-6 animate-fade-up">
          <Tabs tab={tab} onChange={setTab} />
          <div className="relative mb-3">
            {searching ? (
              <Loader2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 animate-spin" />
            ) : (
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            )}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your notes..."
              aria-label="Search notes"
              className="w-full min-h-[44px] bg-bg-panel border border-bg-border rounded-xl pl-10 pr-11 py-2.5
                text-sm text-fg-primary placeholder-gray-500 focus:outline-none
                focus:border-violet-500/50 transition-all duration-150"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-gray-500 hover:text-fg-primary transition"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1 mb-3 -mx-1 px-1" role="group" aria-label="Filter by tag">
              {["", ...tags].map((t) => (
                <button key={t || "all"} type="button" onClick={() => setTagFilter(t)} aria-pressed={tagFilter === t}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-semibold border whitespace-nowrap transition ${tagFilter === t ? "bg-violet-600 text-white border-violet-600" : "border-bg-border text-gray-600 hover:text-fg-primary"}`}>
                  {t || "All"}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="space-y-2.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 rounded-xl skeleton" />
              ))}
            </div>
          ) : shownNotes.length === 0 ? (
            <div className="text-center pt-16 px-4">
              <StickyNote size={28} className="text-gray-700 mx-auto mb-3" />
              <p className="text-sm text-gray-600 leading-relaxed">
                {searchQuery
                  ? `No notes found for "${searchQuery}".`
                  : tagFilter ? `No notes tagged "${tagFilter}".`
                  : "No notes yet. Save formulas, definitions, or anything you want to remember."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {shownNotes.map((n, i) => (
                <NoteCard
                  key={n._id}
                  note={n}
                  index={i}
                  onOpen={openNote}
                  onRequestMenu={(note, x, y) => setMenu({ note, x, y })}
                />
              ))}
            </div>
          )}

          <button
            onClick={openNew}
            className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 rounded-full
              bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center
              shadow-glow-violet transition-all duration-150 active:scale-95 hover:-translate-y-0.5 z-20"
            title="New note"
            aria-label="New note"
          >
            <Plus size={22} />
          </button>

          {menu && (
            <ContextMenu
              x={menu.x}
              y={menu.y}
              onClose={() => setMenu(null)}
              items={[
                {
                  label: "Edit",
                  icon: Edit3,
                  onClick: () => openNote(menu.note._id),
                },
                {
                  label: "Delete",
                  icon: Trash2,
                  danger: true,
                  confirm: true,
                  onClick: () => handleQuickDelete(menu.note._id),
                },
              ]}
            />
          )}
        </div>
      ) : (
        <div
          className="max-w-2xl mx-auto px-5 py-6 animate-fade-up flex flex-col"
          style={{ minHeight: "calc(100dvh - 60px)" }}
        >
          {editLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 size={20} className="text-gray-500 animate-spin" />
            </div>
          ) : (
            <>
              <input
                type="text"
                value={editTag}
                onChange={(e) => setEditTag(e.target.value)}
                placeholder="Tag (optional) — e.g. Physics formula"
                aria-label="Tag"
                maxLength={40}
                className="mb-3 bg-bg-panel border border-bg-border rounded-xl px-4 py-2
                  text-xs text-fg-primary placeholder-gray-500 focus:outline-none
                  focus:border-violet-500/50 transition-all duration-150"
              />
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Write anything — a formula, a definition, a quick reminder..."
                aria-label="Note"
                maxLength={10000}
                autoFocus
                className="flex-1 w-full bg-transparent text-[0.9rem] leading-relaxed text-fg-primary
                  placeholder-gray-500 resize-none focus:outline-none font-sans"
              />

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-bg-border mt-4">
                {activeNoteId ? (
                  <button
                    onClick={handleDelete}
                    disabled={deleting || saving}
                    className="min-h-[44px] flex items-center gap-1.5 text-xs text-red-500/80 hover:text-red-500
                      transition disabled:opacity-50 px-3 rounded-lg hover:bg-red-500/10"
                  >
                    <Trash2 size={13} />
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                ) : <span />}

                <button
                  onClick={handleSave}
                  disabled={saving || deleting || !editContent.trim()}
                  className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed
                    text-white text-xs font-semibold px-5 min-h-[44px] rounded-xl transition-all duration-150
                    active:scale-[0.97]"
                >
                  {saving ? "Saving..." : "Save Note"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}