import { apiClient } from "./client";

export const couponsApi = {
  list: (params) => apiClient.get("/coupons", { params }),
  get: (id) => apiClient.get(`/coupons/${id}`),
  create: (payload) => apiClient.post("/coupons", payload),
  update: (id, payload) => apiClient.put(`/coupons/${id}`, payload),
  remove: (id) => apiClient.delete(`/coupons/${id}`),
};
