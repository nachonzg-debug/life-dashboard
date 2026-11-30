"use client";

import { addDays, toISODate } from "@/lib/dates";
import { CATEGORY_META } from "@/lib/categories";
import type { CalendarEvent } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

function startOfMonthGrid(year: number, month: number): string {
  const first = new Date(year, month, 1);
  const weekday = first.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday; // Monday-first grid
  const start = new Date(year, month, 1 + diff);
  return toISODate(start);
}

export function MonthGrid({
  year,
  month, // 0-indexed
  today,
  selected,
  occurrencesByDate,
  onSelectDay,
  onChangeMonth,
}: {
  year: number;
  month: number;
  today: string;
  selected: string;
  occurrencesByDate: Map<string, CalendarEvent[]>;
  onSelectDay: (iso: string) => void;
  onChangeMonth: (delta: number) => void;
}) {
  const start = startOfMonthGrid(year, month);
  const days: string[] = [];
  let cursor = start;
  for (let i = 0; i < 42; i++) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }

  const monthLabel = new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="deco-card p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <button
          onClick={() => onChangeMonth(-1)}
          className="rounded-xl p-1 text-[var(--color-gold)] hover:bg-[rgba(99,102,241,0.1)]"
          aria-label="Previous month"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-medium text-[#c7c7cf]">
          {monthLabel}
        </span>
        <button
          onClick={() => onChangeMonth(1)}
          className="rounded-xl p-1 text-[var(--color-gold)] hover:bg-[rgba(99,102,241,0.1)]"
          aria-label="Next month"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[#9a9aa4]">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((iso) => {
          const inMonth = new Date(iso + "T00:00:00").getMonth() === month;
          const isSelected = iso === selected;
          const isToday = iso === today;
          const events = occurrencesByDate.get(iso) ?? [];
          const dots = [...new Set(events.map((e) => e.category))].slice(0, 4);

          return (
            <button
              key={iso}
              onClick={() => onSelectDay(iso)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition-colors ${
                isSelected
                  ? "bg-[var(--color-gold)] text-white font-medium"
                  : inMonth
                  ? "text-[#c7c7cf] hover:bg-[rgba(99,102,241,0.08)]"
                  : "text-[#4b4b54]"
              } ${isToday && !isSelected ? "ring-1 ring-[var(--color-cyan)]" : ""}`}
            >
              <span>{Number(iso.slice(8, 10))}</span>
              {dots.length > 0 && (
                <span className="absolute bottom-0.5 flex gap-0.5">
                  {dots.map((cat) => (
                    <span
                      key={cat}
                      className="h-1 w-1 rounded-full"
                      style={{ background: isSelected ? "#000" : CATEGORY_META[cat].dot }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
