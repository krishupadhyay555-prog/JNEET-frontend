// Question bookmarks (Notes → Bookmarks, and the bookmark button in reviews).
import api from "./axiosInstance.js";

export const bookmarksApi = {
  list:      (params)   => api.get("/bookmarks", { params }),
  inAttempt: (id)       => api.get(`/bookmarks/attempt/${id}`),
  add:       (data)     => api.post("/bookmarks", data),
  remove:    (id)       => api.delete(`/bookmarks/${id}`),
  restore:   (id)       => api.post(`/bookmarks/${id}/restore`),
  check:     (id, data) => api.post(`/bookmarks/${id}/check`, data),
};

// One request per attempt, shared by every question card on the page.
const cache = new Map();
export function attemptBookmarks(attemptId) {
  if (!cache.has(attemptId)) {
    cache.set(attemptId, bookmarksApi.inAttempt(attemptId)
      .then((r) => new Map((r.data.items ?? []).map((i) => [i.questionId, i.id])))
      .catch(() => { cache.delete(attemptId); return new Map(); }));
  }
  return cache.get(attemptId);
}
export const forgetAttemptBookmarks = (attemptId) => cache.delete(attemptId);
