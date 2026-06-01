

const memoryFallback = new Map();
let storageOk = null;

function probe() {
  if (storageOk !== null) return storageOk;
  try {
    const k = "__stockpile_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    storageOk = true;
  } catch {
    storageOk = false;
  }
  return storageOk;
}

export const safeStorage = {
  get(key, fallback = null) {
    if (typeof window === "undefined") return fallback;
    if (!probe()) return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
    }
  },
  set(key, value) {
    if (typeof window === "undefined") return;
    memoryFallback.set(key, value);
    if (!probe()) return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      
    }
  },
};
