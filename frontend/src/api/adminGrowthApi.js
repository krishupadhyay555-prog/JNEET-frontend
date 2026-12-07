import api from "./axiosInstance.js";

// Founder-only (/admin): invite programme + creator codes.
export const adminReferralApi = {
  list:    (status) => api.get("/admin/referrals", { params: status ? { status } : {} }),
  approve: (id)     => api.post(`/admin/referrals/${id}/approve`),
  revoke:  (id)     => api.post(`/admin/referrals/${id}/revoke`),
};

export const adminAffiliateApi = {
  report:   ()             => api.get("/admin/affiliates"),
  create:   (data)         => api.post("/admin/affiliates", data),
  update:   (id, data)     => api.patch(`/admin/affiliates/${id}`, data),
  markPaid: (paymentIds)   => api.post("/admin/affiliates/commissions/mark-paid", { paymentIds }),
  csv:      ()             => api.get("/admin/affiliates/report.csv", { responseType: "blob" }),
};
