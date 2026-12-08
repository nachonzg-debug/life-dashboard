"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, RefreshCw, Apple, Mail, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader, EmptyState, Button } from "@/components/ui";
import { MonthGrid } from "@/components/calendar/MonthGrid";
import { WeekAgenda } from "@/components/calendar/WeekAgenda";
import { EventModal } from "@/components/calendar/EventModal";
import { EventCard } from "@/components/calendar/EventCard";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useToday } from "@/lib/useToday";
import { KEYS } from "@/lib/storageKeys";
import {
  addDays,
  expandOccurrences,
  formatNiceDate,
  startOfWeek,
  toISODate,
} from "@/lib/dates";
import type { CalendarEvent } from "@/lib/types";
import { v4 as uuid } from "uuid";

type SyncStatus = "idle" | "syncing" | "done" | "error";
type View = "week" | "month";

export default function CalendarPage() {
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>(KEYS.events, []);
  const today = useToday();
  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const [modal, setModal] = useState<"closed" | "new" | CalendarEvent>("closed");

  const [appleStatus, setAppleStatus] = useState<SyncStatus>("idle");
  const [appleError, setAppleError] = useState<string | null>(null);
  const [solidStatus, setSolidStatus] = useState<SyncStatus>("idle");
  const [solidError, setSolidError] = useState<string | null>(null);
  const hasAutoSynced = useRef(false);

  async function syncApple() {
    setAppleStatus("syncing");
    setAppleError(null);
    try {
      const res = await fetch("/api/calendar/apple", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      setEvents((prev) => [
        ...prev.filter((e) => e.source !== "apple"),
        ...(data.events as CalendarEvent[]),
      ]);
      setAppleStatus("done");
    } catch (err) {
      setAppleError(err instanceof Error ? err.message : "Sync failed");
      setAppleStatus("error");
    }
  }

  async function syncSolid() {
    setSolidStatus("syncing");
    setSolidError(null);
    try {
      const res = await fetch("/api/calendar/outlook-solid", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      setEvents((prev) => [
        ...prev.filter((e) => e.source !== "outlook-solid"),
        ...(data.events as CalendarEvent[]),
      ]);
      setSolidStatus("done");
    } catch (err) {
      setSolidError(err instanceof Error ? err.message : "Sync failed");
      setSolidStatus("error");
    }
  }

  useEffect(() => {
    if (!today || hasAutoSynced.current) return;
    hasAutoSynced.current = true;
    syncApple();
    syncSolid();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  useEffect(() => {
    if (!today) return;
    // Intentional: seeds view state from the clock, which is only known
    // client-side (see useToday).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCursor((c) => {
      if (c) return c;
      const d = new Date(today + "T00:00:00");
      return { year: d.getFullYear(), month: d.getMonth() };
    });
    setSelected((s) => s ?? today);
    setWeekStart((w) => w ?? startOfWeek(today));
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

  if (!today || !cursor || !selected || !weekStart) return null;

  const weekEnd = addDays(weekStart, 6);
  const weekLabel =
    formatNiceDate(weekStart).replace(/^\w+, /, "") + " – " + formatNiceDate(weekEnd).replace(/^\w+, /, "");

  return (
    <div className="px-5">
      <PageHeader title="Calendar" subtitle="Everything, colour-coded, in one place." />

      <div className="deco-card mb-4 flex items-center gap-3 px-4 py-3">
        <Apple size={18} className="shrink-0 text-[#a1a1aa]" />
        <div className="flex-1">
          <p className="text-sm text-[#e7e7ea]">Apple Calendar</p>
          <p className="text-xs text-[#9a9aa4]">
            {appleStatus === "syncing" && "Syncing…"}
            {appleStatus === "done" && "Synced"}
            {appleStatus === "error" &&
              (appleError?.includes("isn't configured")
                ? "Not connected yet"
                : `Sync failed: ${appleError}`)}
            {appleStatus === "idle" && "Not synced yet"}
          </p>
        </div>
        <Button variant="ghost" onClick={syncApple} disabled={appleStatus === "syncing"} className="shrink-0">
          <RefreshCw size={13} className={appleStatus === "syncing" ? "animate-spin" : ""} />
        </Button>
      </div>

      <div className="deco-card mb-4 flex items-center gap-3 px-4 py-3">
        <Mail size={18} className="shrink-0 text-[#a1a1aa]" />
        <div className="flex-1">
          <p className="text-sm text-[#e7e7ea]">SOLID Outlook</p>
          <p className="text-xs text-[#9a9aa4]">
            {solidStatus === "syncing" && "Syncing…"}
            {solidStatus === "done" && "Synced"}
            {solidStatus === "error" &&
              (solidError?.includes("isn't connected")
                ? "Not connected yet"
                : `Sync failed: ${solidError}`)}
            {solidStatus === "idle" && "Not synced yet"}
          </p>
        </div>
        <Button variant="ghost" onClick={syncSolid} disabled={solidStatus === "syncing"} className="shrink-0">
          <RefreshCw size={13} className={solidStatus === "syncing" ? "animate-spin" : ""} />
        </Button>
      </div>

      <p className="-mt-2 mb-4 text-[11px] text-[#76767f]">
        Synced data lives on this device only — tap sync again on any other phone or
        browser you use.
      </p>

      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex rounded-xl bg-white/5 p-1">
          {(["week", "month"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                view === v ? "bg-[var(--color-gold)] text-white" : "text-[#9a9aa4]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <button
          onClick={() => setModal("new")}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--color-gold)] px-3 py-1.5 text-sm font-medium text-white"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {view === "week" ? (
        <>
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={() => setWeekStart((w) => addDays(w!, -7))}
              className="rounded-lg p-1.5 text-[var(--color-gold)] hover:bg-white/5"
              aria-label="Previous week"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-medium text-[#c7c7cf]">{weekLabel}</span>
            <button
              onClick={() => setWeekStart((w) => addDays(w!, 7))}
              className="rounded-lg p-1.5 text-[var(--color-gold)] hover:bg-white/5"
              aria-label="Next week"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="pb-6">
            <WeekAgenda
              startDate={weekStart}
              today={today}
              events={events}
              onSelectEvent={(ev) => setModal(ev)}
            />
          </div>
        </>
      ) : (
        <>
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

          <h2 className="mt-5 text-sm font-medium text-[#c7c7cf]">{formatNiceDate(selected)}</h2>

          <div className="mt-3 space-y-2 pb-6">
            {selectedEvents.length === 0 ? (
              <EmptyState>Nothing on the books for this day.</EmptyState>
            ) : (
              selectedEvents.map((ev) => (
                <EventCard key={ev.id + ev.date} event={ev} onClick={() => setModal(ev)} />
              ))
            )}
          </div>
        </>
      )}

      {modal !== "closed" && (
        <EventModal
          initial={modal === "new" ? undefined : modal}
          defaultDate={modal === "new" ? (view === "week" ? today : selected) : selected}
          onSave={handleSave}
          onDelete={modal !== "new" ? () => handleDelete((modal as CalendarEvent).id) : undefined}
          onClose={() => setModal("closed")}
        />
      )}
    </div>
  );
}
