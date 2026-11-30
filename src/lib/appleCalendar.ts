import { createDAVClient } from "tsdav";
import ical, { type CalendarResponse, type VEvent } from "node-ical";
import { addDays, toISODate, todayISO } from "./dates";
import type { CalendarEvent } from "./types";

function isConfigured() {
  return Boolean(process.env.APPLE_ID_EMAIL && process.env.APPLE_APP_SPECIFIC_PASSWORD);
}

function valueOf(pv: unknown): string {
  if (pv == null) return "";
  if (typeof pv === "string") return pv;
  if (typeof pv === "object" && "val" in (pv as Record<string, unknown>)) {
    return String((pv as { val: unknown }).val ?? "");
  }
  return String(pv);
}

function toLocalParts(d: Date): { date: string; time: string } {
  return {
    date: toISODate(d),
    time: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  };
}

/** Fetches events from the user's iCloud calendars via CalDAV, expanding recurrences into
 *  individual dated occurrences within the sync window rather than mapping onto our own
 *  (much simpler) recurrence model. */
export async function fetchAppleCalendarEvents(): Promise<CalendarEvent[]> {
  if (!isConfigured()) {
    throw new Error("Apple Calendar isn't configured yet — set APPLE_ID_EMAIL and APPLE_APP_SPECIFIC_PASSWORD");
  }

  const client = await createDAVClient({
    serverUrl: "https://caldav.icloud.com",
    credentials: {
      username: process.env.APPLE_ID_EMAIL!,
      password: process.env.APPLE_APP_SPECIFIC_PASSWORD!,
    },
    authMethod: "Basic",
    defaultAccountType: "caldav",
  });

  const calendars = await client.fetchCalendars();

  const today = todayISO();
  const rangeStart = addDays(today, -14);
  const rangeEnd = addDays(today, 180);
  const from = new Date(rangeStart + "T00:00:00Z");
  const to = new Date(rangeEnd + "T00:00:00Z");

  const events: CalendarEvent[] = [];

  for (const calendar of calendars) {
    let objects;
    try {
      objects = await client.fetchCalendarObjects({
        calendar,
        timeRange: { start: from.toISOString(), end: to.toISOString() },
      });
    } catch {
      continue; // some calendars (e.g. birthdays) can reject time-range queries; skip them
    }

    const calendarName = valueOf(calendar.displayName) || undefined;

    for (const obj of objects) {
      if (!obj.data) continue;

      let parsed: CalendarResponse;
      try {
        parsed = ical.sync.parseICS(obj.data);
      } catch {
        continue;
      }

      for (const key of Object.keys(parsed)) {
        const component = parsed[key];
        if (!component || component.type !== "VEVENT") continue;
        events.push(...expandVEvent(component, from, to, calendarName));
      }
    }
  }

  return events;
}

function expandVEvent(
  component: VEvent,
  from: Date,
  to: Date,
  calendarName?: string
): CalendarEvent[] {
  const title = valueOf(component.summary) || "Untitled";
  const location = valueOf(component.location) || undefined;

  const base = {
    title,
    location,
    notes: calendarName ? `From ${calendarName}` : undefined,
    category: "apple" as const,
    recurrence: "none" as const,
    source: "apple" as const,
  };

  const makeEvent = (
    id: string,
    start: Date,
    end: Date | undefined,
    isFullDay: boolean
  ): CalendarEvent => {
    const { date, time } = toLocalParts(start);
    const endTime = !isFullDay && end ? toLocalParts(end).time : undefined;
    return {
      ...base,
      id,
      date,
      time: isFullDay ? undefined : time,
      endTime: isFullDay ? undefined : endTime,
    };
  };

  if (component.rrule) {
    const instances = ical.expandRecurringEvent(component, { from, to });
    return instances.map((inst) =>
      makeEvent(`apple-${component.uid}-${toISODate(inst.start)}`, inst.start, inst.end, inst.isFullDay)
    );
  }

  if (component.start && component.start >= from && component.start <= to) {
    const isFullDay = Boolean((component.start as unknown as { dateOnly?: boolean }).dateOnly);
    return [makeEvent(`apple-${component.uid}`, component.start, component.end, isFullDay)];
  }

  return [];
}
