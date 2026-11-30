import { addDays, startOfWeek, todayISO } from "./dates";
import type { CfaLogEntry, CfaPlanDay, CfaSettings } from "./types";

export function minutesOnDate(log: CfaLogEntry[], date: string): number {
  return log.filter((l) => l.date === date).reduce((sum, l) => sum + l.minutes, 0);
}

export function lastNDays(n: number, fromISO: string = todayISO()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(fromISO, -i));
  return out;
}

export function currentStreak(log: CfaLogEntry[], today: string = todayISO()): number {
  let streak = 0;
  let cursor = today;
  // today not logged yet is fine; just don't count it, keep checking backward from yesterday.
  if (minutesOnDate(log, cursor) === 0) cursor = addDays(cursor, -1);
  while (minutesOnDate(log, cursor) > 0) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function weekTotals(log: CfaLogEntry[], today: string = todayISO()) {
  const start = startOfWeek(today);
  const days = lastNDays(7, addDays(start, 6));
  const minutes = days.reduce((sum, d) => sum + minutesOnDate(log, d), 0);
  return { start, minutes, hours: minutes / 60 };
}

export function paceStatus(
  plan: CfaPlanDay[],
  log: CfaLogEntry[],
  today: string = todayISO()
): { expectedMinutes: number; loggedMinutes: number; status: "ahead" | "on-pace" | "behind" } {
  const expectedMinutes = plan
    .filter((p) => p.date <= today)
    .reduce((sum, p) => sum + p.targetMinutes, 0);
  const loggedMinutes = log
    .filter((l) => l.date <= today)
    .reduce((sum, l) => sum + l.minutes, 0);

  const ratio = expectedMinutes === 0 ? 1 : loggedMinutes / expectedMinutes;
  const status = ratio >= 1.05 ? "ahead" : ratio >= 0.9 ? "on-pace" : "behind";
  return { expectedMinutes, loggedMinutes, status };
}

export function totalTargetMinutes(settings: CfaSettings, plan: CfaPlanDay[]): number {
  return plan.reduce((sum, p) => sum + p.targetMinutes, 0) || 0;
}

/** Groups contiguous plan days that share the same topic into blocks. */
export function groupPlanByTopic(plan: CfaPlanDay[]) {
  const blocks: { topic: string; dates: string[] }[] = [];
  for (const day of plan) {
    const last = blocks[blocks.length - 1];
    if (last && last.topic === day.topic) {
      last.dates.push(day.date);
    } else {
      blocks.push({ topic: day.topic, dates: [day.date] });
    }
  }
  return blocks;
}
