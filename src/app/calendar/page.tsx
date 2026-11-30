"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/ui";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { EventModal } from "@/components/calendar/EventModal";
import { EventCard } from "@/components/calendar/EventCard";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useToday } from "@/lib/useToday";
import { KEYS } from "@/lib/storageKeys";
import { addDays, expandOccurrences, formatNiceDate, toISODate } from "@/lib/dates";
import type { CalendarEvent } from "@/lib/types";
import { v4 as uuid } from "uuid";

export default function CalendarPage() {
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>(KEYS.events, []);
  const today = useToday();
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [modal, setModal] = useState<"closed" | "new" | CalendarEvent>("closed");

  useEffect(() => {
    if (!today) return;
    // Intentional: seeds the month/selected-day state from the clock, which
    // is only known client-side (see useToday).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCursor((c) => {
      if (c) return c;
      const d = new Date(today + "T00:00:00");
      return { year: d.getFullYear(), month: d.getMonth() };
    });
    setSelected((s) => s ?? today);
  }, [today]);

  const gridFrom = useMemo(() => {
    if (!cursor) return "";
    const d = new Date(cursor.year, cursor.month, 1);
    return addDays(toISODate(d), -7);
  }, [cursor]);
  const gridTo = useMemo(() => {
    if (!cursor) return "";
    const d = new Date(cursor.year, cursor.month + 1, 0);
    return addDays(toISODate(d), 7);
  }, [cursor]);

  const occurrencesByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    if (!gridFrom || !gridTo) return map;
    for (const ev of events) {
      for (const date of expandOccurrences(ev, gridFrom, gridTo)) {
        map.set(date, [...(map.get(date) ?? []), ev]);
      }
    }
    return map;
  }, [events, gridFrom, gridTo]);

  const selectedEvents = (occurrencesByDate.get(selected ?? "") ?? []).sort((a, b) =>
    (a.time ?? "99:99").localeCompare(b.time ?? "99:99")
  );

  function handleSave(form: Omit<CalendarEvent, "id" | "source"> & { id?: string }) {
    if (form.id) {
      setEvents((prev) => prev.map((e) => (e.id === form.id ? { ...e, ...form, id: form.id! } : e)));
    } else {
      setEvents((prev) => [
        ...prev,
        { ...form, id: uuid(), source: "manual" } as CalendarEvent,
      ]);
    }
    setModal("closed");
  }

  function handleDelete(id: string) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setModal("closed");
  }

  if (!today || !cursor || !selected) return null;

  return (
    <div className="px-5">
      <PageHeader title="Calendar" subtitle="Everything, colour-coded, in one place." />

      <MonthGrid
        year={cursor.year}
        month={cursor.month}
        today={today}
        selected={selected}
        occurrencesByDate={occurrencesByDate}
        onSelectDay={setSelected}
        onChangeMonth={(delta) =>
          setCursor((c) => {
            const base = c ?? { year: new Date(today + "T00:00:00").getFullYear(), month: new Date(today + "T00:00:00").getMonth() };
            const d = new Date(base.year, base.month + delta, 1);
            return { year: d.getFullYear(), month: d.getMonth() };
          })
        }
      />

      <div className="mt-5 flex items-center justify-between">
        <h2 className="font-display text-sm uppercase tracking-wide text-gold-glow">
          {formatNiceDate(selected)}
        </h2>
        <button
          onClick={() => setModal("new")}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--color-gold)] px-3 py-1.5 text-xs font-display uppercase text-black shadow-[0_0_14px_rgba(212,175,55,0.35)]"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      <div className="mt-3 space-y-2 pb-6">
        {selectedEvents.length === 0 ? (
          <EmptyState>Nothing on the books for this day.</EmptyState>
        ) : (
          selectedEvents.map((ev) => (
            <EventCard key={ev.id + ev.date} event={ev} onClick={() => setModal(ev)} />
          ))
        )}
      </div>

      {modal !== "closed" && (
        <EventModal
          initial={modal === "new" ? undefined : modal}
          defaultDate={selected}
          onSave={handleSave}
          onDelete={modal !== "new" ? () => handleDelete((modal as CalendarEvent).id) : undefined}
          onClose={() => setModal("closed")}
        />
      )}
    </div>
  );
}
