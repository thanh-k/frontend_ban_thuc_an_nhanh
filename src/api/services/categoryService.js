import { apiClient } from "../client";

const pickList = (res) => res?.data?.data ?? res?.data ?? [];

export const categoryService = {
  async getAll() {
    const res = await apiClient.get("/categories");
    const list = pickList(res);
    return Array.isArray(list) ? list : [];
  },

  async getById(id) {
    const res = await apiClient.get(`/categories/${id}`);
    return res?.data?.data ?? res?.data;
  },
};
