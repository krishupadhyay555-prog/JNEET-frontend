// ============================================================
//  JNEET+ AI — components/tests/BookmarkQuestion.jsx
//  "Bookmark" toggle on a reviewed question → Notes → Bookmarks.
//  Optimistic: the icon flips at once and flips back if saving fails.
// ============================================================
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import toast from "react-hot-toast";
import { bookmarksApi, attemptBookmarks, forgetAttemptBookmarks } from "../../api/bookmarksApi.js";

export function BookmarkQuestion({ attemptId, questionId }) {
  const [id, setId] = useState(null);       // bookmark id when saved
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    attemptBookmarks(attemptId).then((m) => { if (!off) setId(m.get(String(questionId)) ?? null); });
    return () => { off = true; };
  }, [attemptId, questionId]);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const was = id;
    setId(was ? null : "saving");
    try {
      if (was) {
        await bookmarksApi.remove(was);
        toast.success("Bookmark removed");
      } else {
        const { data } = await bookmarksApi.add({ attemptId, questionId: String(questionId) });
        setId(data.bookmark.id);
        toast.success("Saved to Notes → Bookmarks");
      }
      forgetAttemptBookmarks(attemptId);
    } catch (err) {
      setId(was);
      toast.error(err.response?.data?.error || "Couldn't save the bookmark. Try again.");
    } finally { setBusy(false); }
  };

  const on = Boolean(id);
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? "Remove bookmark" : "Bookmark this question"}
      className={`mt-3 mr-4 min-h-[44px] inline-flex items-center gap-1.5 text-[11.5px] transition-colors ${on ? "text-violet-600 font-semibold" : "text-gray-600 hover:text-fg-primary"}`}>
      {on ? <BookmarkCheck size={13} /> : <Bookmark size={13} />} {on ? "Bookmarked" : "Bookmark"}
    </button>
  );
}
