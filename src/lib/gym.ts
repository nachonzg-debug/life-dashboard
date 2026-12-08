/** Fixed 5-day gym split, Monday through Friday; weekends are rest days. */
const GYM_SPLIT: Record<number, string> = {
  1: "Chest & Triceps",
  2: "Back & Biceps",
  3: "Shoulders & Legs",
  4: "Arms",
  5: "Chest & Back",
};

export function gymForDate(dateISO: string): string | null {
  const day = new Date(dateISO + "T00:00:00").getDay(); // 0=Sun..6=Sat
  return GYM_SPLIT[day] ?? null;
}
