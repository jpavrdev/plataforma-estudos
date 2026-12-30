import { useEffect, useState } from 'react';

// The clock for render: the current time, refreshed every `intervalMs`. Null
// until the first tick, because nothing in render may read the clock itself.
export function useNow(intervalMs: number): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
