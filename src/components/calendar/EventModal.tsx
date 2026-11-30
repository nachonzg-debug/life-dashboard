"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/categories";
import { WEEKDAY_LABELS } from "@/lib/dates";
import type { CalendarEvent, Category, Recurrence } from "@/lib/types";
import { Button } from "@/components/ui";

const EMPTY: Omit<CalendarEvent, "id" | "source"> = {
  title: "",
  category: "other",
  date: "",
  recurrence: "none",
};

export function EventModal({
  initial,
  defaultDate,
  onSave,
  onDelete,
  onClose,
}: {
  initial?: CalendarEvent;
  defaultDate: string;
  onSave: (event: Omit<CalendarEvent, "id" | "source"> & { id?: string }) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState(() =>
    initial ? { ...initial } : { ...EMPTY, date: defaultDate }
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const toggleWeekday = (day: number) => {
    setForm((f) => {
      const current = f.recurrenceDays ?? [];
      const next = current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day].sort();
      return { ...f, recurrenceDays: next };
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center">
      <div className="deco-card max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[rgba(212,175,55,0.2)] px-4 py-3">
          <h3 className="font-display text-sm uppercase tracking-wide text-gold-glow">
            {initial ? "Edit Event" : "New Event"}
          </h3>
          <button onClick={onClose} className="text-[#a79b8c] hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-4 py-4">
          <label className="block text-xs text-[#a79b8c]">
            Title
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
              placeholder="Corporate Finance lecture"
            />
          </label>

          <label className="block text-xs text-[#a79b8c]">
            Category
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
              className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
            >
              {CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#a79b8c]">
              Date
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
              />
            </label>
            <label className="block text-xs text-[#a79b8c]">
              Time (optional)
              <input
                type="time"
                value={form.time ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value || undefined }))}
                className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
              />
            </label>
          </div>

          <label className="block text-xs text-[#a79b8c]">
            Location (optional)
            <input
              value={form.location ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value || undefined }))}
              className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
            />
          </label>

          <label className="block text-xs text-[#a79b8c]">
            Repeats
            <select
              value={form.recurrence}
              onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value as Recurrence }))}
              className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Every 2 weeks</option>
            </select>
          </label>

          {(form.recurrence === "weekly" || form.recurrence === "biweekly") && (
            <div>
              <p className="mb-1.5 text-xs text-[#a79b8c]">On these days</p>
              <div className="flex gap-1.5">
                {WEEKDAY_LABELS.map((label, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleWeekday(idx)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] ${
                      (form.recurrenceDays ?? []).includes(idx)
                        ? "bg-[var(--color-gold)] text-black"
                        : "border border-[rgba(212,175,55,0.3)] text-[#a79b8c]"
                    }`}
                  >
                    {label[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {form.recurrence !== "none" && (
            <label className="block text-xs text-[#a79b8c]">
              Repeat until (optional)
              <input
                type="date"
                value={form.recurrenceUntil ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, recurrenceUntil: e.target.value || undefined }))
                }
                className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
              />
            </label>
          )}

          <label className="block text-xs text-[#a79b8c]">
            Notes (optional)
            <textarea
              value={form.notes ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value || undefined }))}
              rows={2}
              className="mt-1 w-full rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[rgba(212,175,55,0.2)] px-4 py-3">
          {initial && onDelete ? (
            <Button variant="danger" onClick={onDelete}>
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              disabled={!form.title.trim() || !form.date}
              onClick={() => onSave({ ...form, id: initial?.id })}
            >
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
