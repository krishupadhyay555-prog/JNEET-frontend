// Admin preview access (admins only; the server answers 404 to everyone else).
import api from "./axiosInstance.js";

export const adminAccessApi = {
  status:  ()      => api.get("/auth/admin-access"),
  code:    ()      => api.post("/auth/admin-access/code"),
  verify:  (data)  => api.post("/auth/admin-access/verify", data),
  preview: (as)    => api.post("/auth/admin-access/preview", { as }),
  end:     ()      => api.post("/auth/admin-access/end"),
};
