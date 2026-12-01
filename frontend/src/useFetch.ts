import { useEffect, useState } from 'react';

const PREFIX = 'cv_cache_';

export function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Fetches data; if the network fails, falls back to the last saved copy (offline sample data). */
export function useFetch<T>(fn: () => Promise<T>, cacheKey: string) {
  const [data, setData] = useState<T | null>(() => readCache<T>(cacheKey));
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    setLoading(true);
    fn()
      .then((d) => {
        if (!on) return;
        setData(d);
        setError(false);
        try { localStorage.setItem(PREFIX + cacheKey, JSON.stringify(d)); } catch { /* ignore */ }
      })
      .catch(() => { if (on) setError(true); })
      .finally(() => { if (on) setLoading(false); });
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, tick]);
  return { data, error, loading, reload: () => setTick((n) => n + 1) };
}
