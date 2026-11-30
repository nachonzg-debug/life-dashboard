"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatNiceDate } from "@/lib/dates";
import type { CfaPlanDay } from "@/lib/types";

export function PlanBlock({
  topic,
  dates,
  plan,
  today,
  onToggle,
  defaultOpen,
}: {
  topic: string;
  dates: string[];
  plan: CfaPlanDay[];
  today: string;
  onToggle: (date: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  const planByDate = new Map(plan.map((p) => [p.date, p]));
  const doneCount = dates.filter((d) => planByDate.get(d)?.done).length;
  const containsToday = dates.includes(today);

  return (
    <div className={`deco-card ${containsToday ? "ring-1 ring-[var(--color-gold)]" : ""}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div>
          <p className="text-sm text-[#f1e6d0]">{topic}</p>
          <p className="text-[11px] text-[#8a8077]">
            {formatNiceDate(dates[0])} – {formatNiceDate(dates[dates.length - 1])} · {doneCount}/
            {dates.length} days
          </p>
        </div>
        <ChevronDown
          size={16}
          className={`text-[var(--color-gold)] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="space-y-1 border-t border-[rgba(212,175,55,0.15)] px-4 py-3">
          {dates.map((d) => {
            const day = planByDate.get(d);
            if (!day) return null;
            return (
              <label
                key={d}
                className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs ${
                  d === today ? "bg-[rgba(212,175,55,0.1)]" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={day.done}
                  onChange={() => onToggle(d)}
                  className="h-3.5 w-3.5 accent-[var(--color-gold)]"
                />
                <span className={day.done ? "text-[#5c5349] line-through" : "text-[#d8cdbb]"}>
                  {formatNiceDate(d)}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
