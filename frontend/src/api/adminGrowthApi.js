import api from "./axiosInstance.js";

// Founder-only (/admin): invite programme + creator codes.
export const adminReferralApi = {
  list:    (status) => api.get("/admin/referrals", { params: status ? { status } : {} }),
  approve: (id)     => api.post(`/admin/referrals/${id}/approve`),
  revoke:  (id)     => api.post(`/admin/referrals/${id}/revoke`),
};
