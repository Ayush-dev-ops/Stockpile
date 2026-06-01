import { apiClient } from "./client";

export const productsApi = {
  list: async ({
    search,
    page = 1,
    size = 20,
    sort = "desc",
    category,
    sortBy = "created",
    lowStockOnly = false,
  } = {}) => {
    const { data } = await apiClient.get("/api/products", {
      params: {
        search: search || undefined,
        page,
        size,
        sort,
        category: category || undefined,
        sort_by: sortBy,
        low_stock_only: lowStockOnly ? true : undefined,
      },
    });
    return data;
  },
  get: async (id) => (await apiClient.get(`/api/products/${id}`)).data,
  create: async (payload) => (await apiClient.post("/api/products", payload)).data,
  update: async (id, payload) => (await apiClient.put(`/api/products/${id}`, payload)).data,
  remove: async (id) => (await apiClient.delete(`/api/products/${id}`)).data,
  categories: async () => (await apiClient.get("/api/products/categories")).data,
};
