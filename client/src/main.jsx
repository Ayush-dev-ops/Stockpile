import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { queryClient } from "./services/queryClient";
import { ThemeProvider, useTheme } from "./services/theme.jsx";
import { warmupBackend } from "./api/client";
import App from "./App.jsx";
import "./index.css";

// Kick the backend awake before React even mounts. On free hosting tiers
// (Render, Fly) the container sleeps after idle and a cold boot can take
// 30+ seconds — doing this here means the first real API call lands on a
// container that's already spinning up, not still asleep.
warmupBackend();

function AppToaster() {
  
  const { theme } = useTheme();
  return <Toaster richColors position="top-right" closeButton expand={false} theme={theme} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
       
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </BrowserRouter>
        <AppToaster />
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
