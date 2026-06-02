import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// 45s is uncomfortable for normal calls but it's the right ceiling on free
// hosting tiers (Render/Fly) where the backend container sleeps after a few
// minutes of inactivity and a cold boot can take 30s+. We'd rather wait than
// hard-fail on a perfectly healthy backend that just needed to spin up.
export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 45_000,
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
    } else if (error?.code === "ECONNABORTED") {
      // Friendly fallback for the cold-start case so users see something
      // actionable instead of "timeout of 45000ms exceeded".
      error.message =
        "The server is taking longer than usual to respond. It may be waking from sleep — try again in a moment.";
    }
    return Promise.reject(error);
  },
);

// Fire-and-forget warmup. Hitting /health right at boot starts the backend's
// cold-start clock immediately, so by the time React renders and the dashboard
// query fires the container is already (or nearly) awake. Errors swallowed —
// this is best-effort, not a precondition for the app to work.
export function warmupBackend() {
  apiClient.get("/health", { timeout: 45_000 }).catch(() => {});
}
