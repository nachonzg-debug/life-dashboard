"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Persists state to localStorage under `key`. Reads lazily so SSR/client
 * markup matches (starts at `initial`, then hydrates from storage on mount).
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      // One-time hydration from storage after mount, intentionally outside
      // render (localStorage isn't available during the server prerender).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or unavailable; ignore
    }
  }, [key, value, hydrated]);

  const update = useCallback((updater: T | ((prev: T) => T)) => {
    setValue((prev) =>
      typeof updater === "function" ? (updater as (prev: T) => T)(prev) : updater
    );
  }, []);

  return [value, update, hydrated] as const;
}
