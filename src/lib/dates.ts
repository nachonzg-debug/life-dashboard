import type { CalendarEvent } from "./types";

export function toISODate(d: Date): string {
  // Local date components, not toISOString() (which is UTC and drifts a day
  // off local midnight for most timezones).
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function daysBetween(fromISO: string, toISO: string): number {
  const a = new Date(fromISO + "T00:00:00").getTime();
  const b = new Date(toISO + "T00:00:00").getTime();
  return Math.round((b - a) / 86_400_000);
}

export function formatNiceDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatCountdown(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days}d`;
}

export function startOfWeek(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  const day = d.getDay(); // 0 = Sun
  const diff = day === 0 ? -6 : 1 - day; // ISO week starts Monday
  return addDays(iso, diff);
}

/** Expands a (possibly recurring) event into concrete occurrence dates within [fromISO, toISO]. */
export function expandOccurrences(
  event: CalendarEvent,
  fromISO: string,
  toISO: string
): string[] {
  const out: string[] = [];
  if (event.recurrence === "none") {
    if (event.date >= fromISO && event.date <= toISO) out.push(event.date);
    return out;
  }

  const until = event.recurrenceUntil ?? addDays(toISO, 0);
  const rangeEnd = until < toISO ? until : toISO;
  const cursorStart = event.date > fromISO ? event.date : fromISO;

  let cursor = cursorStart;
  // Walk day by day; fine for a personal calendar's bounded ranges.
  while (cursor <= rangeEnd) {
    if (cursor >= event.date) {
      const d = new Date(cursor + "T00:00:00");
      const weekday = d.getDay();
      const weeksSinceStart = Math.floor(daysBetween(event.date, cursor) / 7);

      if (event.recurrence === "daily") {
        out.push(cursor);
      } else if (event.recurrence === "weekly") {
        if (event.recurrenceDays?.includes(weekday) ?? d.getDay() === new Date(event.date + "T00:00:00").getDay()) {
          out.push(cursor);
        }
      } else if (event.recurrence === "biweekly") {
        const matchesDay =
          event.recurrenceDays?.includes(weekday) ?? weekday === new Date(event.date + "T00:00:00").getDay();
        if (matchesDay && weeksSinceStart % 2 === 0) {
          out.push(cursor);
        }
      }
    }
    cursor = addDays(cursor, 1);
  }

  return out;
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
