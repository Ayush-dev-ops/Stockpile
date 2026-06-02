import { useEffect, useState } from "react";

/**
 * Returns true if a loading query has been pending long enough that the
 * backend is almost certainly cold-starting (and not just slow on a single
 * call). Pages can render a friendlier message in this window instead of
 * the blank skeleton they show for the first few seconds.
 *
 * The default threshold of 4s is short enough to be useful when Render is
 * waking up and long enough that a normal-snappy backend never trips it.
 */
export function useColdStartHint(isLoading, thresholdMs = 4000) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShowHint(false);
      return undefined;
    }
    const t = setTimeout(() => setShowHint(true), thresholdMs);
    return () => clearTimeout(t);
  }, [isLoading, thresholdMs]);

  return showHint;
}
