import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { safeStorage } from "@/utils/safeStorage";

const STORAGE_KEY = "stockpile:theme";
const ThemeContext = createContext({ theme: "dark", toggle: () => {} });

function readStored() {
  if (typeof window === "undefined") return "dark";
  const stored = safeStorage.get(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  
  try {
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
    return prefersLight ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStored);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme === "dark");
    safeStorage.set(STORAGE_KEY, theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      setTheme,
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
