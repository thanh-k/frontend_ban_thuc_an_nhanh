// src/api/services/productService.js
import { apiClient } from "../client";

export const productService = {
  getBaseURL() {
    return apiClient?.defaults?.baseURL || "";
  },

  // Dùng cho trang Staff báo hết món
  async listForStaff(params = {}) {
    // Gọi đúng route đã khai báo ở bước 1
    const res = await apiClient.get("/staff/products", { params });
    // Backend trả về mảng trực tiếp hoặc { data: [] }
    return res.data?.data || res.data || [];
  },

  // Đổi tên hàm thành updateStatusForStaff để khớp với file StaffOutOfStockPage.jsx
  async updateStatusForStaff(id, status) {
    const res = await apiClient.patch(`/products/${id}/status`, { status });
    return res.data?.data || res.data;
  },
};