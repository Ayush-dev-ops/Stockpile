import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});


apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    if (data?.detail) {
      const message =
        Array.isArray(data.errors) && data.errors[0]?.msg
          ? `${data.detail} (${data.errors[0].msg})`
          : data.detail;
      error.message = message;
      error.code = data.code;
    }
    return Promise.reject(error);
  },
);
