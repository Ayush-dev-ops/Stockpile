import { apiClient } from "./client";

export const dashboardApi = {
  stats: async () => (await apiClient.get("/api/dashboard/stats")).data,
};
