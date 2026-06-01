import { apiClient } from "./client";

export const ordersApi = {
  list: async ({ page = 1, size = 20, sort = "desc" } = {}) => {
    const { data } = await apiClient.get("/api/orders", {
      params: { page, size, sort },
    });
    return data;
  },
  get: async (id) => (await apiClient.get(`/api/orders/${id}`)).data,
  create: async (payload) => (await apiClient.post("/api/orders", payload)).data,
  updateStatus: async (id, status) =>
    (await apiClient.patch(`/api/orders/${id}/status`, { status })).data,
  cancel: async (id) => (await apiClient.delete(`/api/orders/${id}`)).data,
};
