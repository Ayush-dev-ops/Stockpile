import { apiClient } from "./client";

export const customersApi = {
  list: async ({ search, page = 1, size = 20, sort = "desc" } = {}) => {
    const { data } = await apiClient.get("/api/customers", {
      params: { search: search || undefined, page, size, sort },
    });
    return data;
  },
  get: async (id) => (await apiClient.get(`/api/customers/${id}`)).data,
  create: async (payload) => (await apiClient.post("/api/customers", payload)).data,
  remove: async (id) => (await apiClient.delete(`/api/customers/${id}`)).data,
};
