"use client";

import { MapPin, Clock, Repeat } from "lucide-react";
import { CATEGORY_META } from "@/lib/categories";
import type { CalendarEvent } from "@/lib/types";

export function EventCard({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick?: () => void;
}) {
  const meta = CATEGORY_META[event.category];
  return (
    <button
      onClick={onClick}
      className="flex w-full items-start gap-3 rounded-xl border-l-2 bg-black/20 px-3 py-2.5 text-left hover:bg-black/30"
      style={{ borderColor: meta.dot }}
    >
      <div className="w-14 shrink-0 pt-0.5 text-right text-[11px] text-[#b4b4bd]">
        {event.time ?? "All day"}
      </div>
      <div className="flex-1">
        <p className="text-sm text-[#e7e7ea]">{event.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#9a9aa4]">
          <span style={{ color: meta.dot }}>{meta.label}</span>
          {event.location && (
            <span className="flex items-center gap-1">
              <MapPin size={11} /> {event.location}
            </span>
          )}
          {event.recurrence !== "none" && (
            <span className="flex items-center gap-1">
              <Repeat size={11} /> {event.recurrence}
            </span>
          )}
        </div>
      </div>
      {event.time && <Clock size={13} className="mt-1 text-[#4b4b54]" />}
    </button>
  );
}
