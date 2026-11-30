"use client";

import { useEffect, useState } from "react";
import { todayISO } from "./dates";

/**
 * Returns today's ISO date, resolved on the client only. `new Date()` reads
 * the clock at render time, which Next.js's Cache Components prerender
 * validation rejects outside an effect — so this starts `null` and fills
 * in after mount.
 */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    // Intentional: resolves the clock only after mount (see doc comment above).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(todayISO());
    const id = setInterval(() => setToday(todayISO()), 60_000);
    return () => clearInterval(id);
  }, []);

  return today;
}
