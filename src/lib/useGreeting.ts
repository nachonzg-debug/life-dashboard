"use client";

import { useEffect, useState } from "react";

/** Client-only time-of-day greeting; starts null to match useToday's SSR-safe pattern. */
export function useGreeting(): string | null {
  const [greeting, setGreeting] = useState<string | null>(null);

  useEffect(() => {
    function update() {
      const hour = new Date().getHours();
      setGreeting(hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening");
    }
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  return greeting;
}
