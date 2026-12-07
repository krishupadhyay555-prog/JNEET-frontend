import api from "./axiosInstance.js";

export const referralApi = {
  me:     ()     => api.get("/referral/me"),
  lookup: (code) => api.get(`/referral/code/${encodeURIComponent(code)}`),
};
