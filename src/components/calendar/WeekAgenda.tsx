"use client";

import { addDays, expandOccurrences, formatNiceDate } from "@/lib/dates";
import { EmptyState } from "@/components/ui";
import { EventCard } from "./EventCard";
import type { CalendarEvent } from "@/lib/types";

export function WeekAgenda({
  startDate,
  today,
  events,
  onSelectEvent,
}: {
  startDate: string;
  today: string;
  events: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));

  return (
    <div className="space-y-5">
      {days.map((day) => {
        const dayEvents = events
          .filter((ev) => expandOccurrences(ev, day, day).length > 0)
          .sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
        const isToday = day === today;

        return (
          <section key={day}>
            <h2
              className={`mb-2 text-sm font-medium ${
                isToday ? "text-[var(--color-gold-bright)]" : "text-[#c7c7cf]"
              }`}
            >
              {formatNiceDate(day)}
              {isToday && <span className="ml-2 text-xs text-[#9a9aa4]">Today</span>}
            </h2>
            <div className="space-y-2">
              {dayEvents.length === 0 ? (
                <EmptyState>Nothing scheduled.</EmptyState>
              ) : (
                dayEvents.map((ev) => (
                  <EventCard key={ev.id + day} event={ev} onClick={() => onSelectEvent(ev)} />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
