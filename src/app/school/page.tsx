"use client";

import { useMemo, useState } from "react";
import { Plus, Link2, Megaphone, Trash2, RefreshCw } from "lucide-react";
import { v4 as uuid } from "uuid";
import { PageHeader, DecoCard, SectionTitle, EmptyState, Button } from "@/components/ui";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import { daysBetween, formatCountdown, formatNiceDate } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import type { Announcement, Course, Deadline } from "@/lib/types";

const COURSE_COLORS = ["#38bdf8", "#fb7185", "#6366f1", "#7d9cff", "#4ade80", "#f59e0b"];

type SyncStatus = "idle" | "syncing" | "done" | "error";

export default function SchoolPage() {
  const [courses, setCourses] = useLocalStorage<Course[]>(KEYS.courses, []);
  const [deadlines, setDeadlines] = useLocalStorage<Deadline[]>(KEYS.deadlines, []);
  const [announcements, setAnnouncements] = useLocalStorage<Announcement[]>(KEYS.announcements, []);

  const [courseDraft, setCourseDraft] = useState("");
  const [showCourseForm, setShowCourseForm] = useState(false);

  const [deadlineDraft, setDeadlineDraft] = useState({ courseId: "", title: "", dueDate: "" });
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);

  const [canvasStatus, setCanvasStatus] = useState<SyncStatus>("idle");
  const [canvasError, setCanvasError] = useState<string | null>(null);

  const today = useToday();

  async function syncCanvas() {
    setCanvasStatus("syncing");
    setCanvasError(null);
    try {
      const res = await fetch("/api/canvas/sync");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");

      setCourses((prev) => {
        const incomingIds = new Set(data.courses.map((c: Course) => c.id));
        return [...data.courses, ...prev.filter((c) => !incomingIds.has(c.id))];
      });
      setDeadlines((prev) => [...prev.filter((d) => d.source !== "canvas"), ...data.deadlines]);
      setAnnouncements((prev) => [
        ...prev.filter((a) => a.source !== "canvas"),
        ...data.announcements,
      ]);
      setCanvasStatus("done");
    } catch (err) {
      setCanvasError(err instanceof Error ? err.message : "Sync failed");
      setCanvasStatus("error");
    }
  }

  const sortedDeadlines = useMemo(
    () => [...deadlines].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [deadlines]
  );

  function addCourse() {
    if (!courseDraft.trim()) return;
    setCourses((prev) => [
      ...prev,
      { id: uuid(), name: courseDraft.trim(), color: COURSE_COLORS[prev.length % COURSE_COLORS.length] },
    ]);
    setCourseDraft("");
    setShowCourseForm(false);
  }

  function removeCourse(id: string) {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setDeadlines((prev) => prev.filter((d) => d.courseId !== id));
  }

  function addDeadline() {
    if (!deadlineDraft.title.trim() || !deadlineDraft.courseId || !deadlineDraft.dueDate) return;
    setDeadlines((prev) => [
      ...prev,
      { id: uuid(), ...deadlineDraft, done: false, source: "manual" },
    ]);
    setDeadlineDraft({ courseId: "", title: "", dueDate: "" });
    setShowDeadlineForm(false);
  }

  function toggleDeadline(id: string) {
    setDeadlines((prev) => prev.map((d) => (d.id === id ? { ...d, done: !d.done } : d)));
  }

  function removeDeadline(id: string) {
    setDeadlines((prev) => prev.filter((d) => d.id !== id));
  }

  function courseFor(id: string) {
    return courses.find((c) => c.id === id);
  }

  if (!today) return null;

  return (
    <div className="px-5">
      <PageHeader title="School" subtitle="Courses, deadlines and announcements." />

      <DecoCard className="mb-5 flex items-center gap-3">
        <Link2 size={18} className="text-neon-cyan" />
        <div className="flex-1">
          <p className="text-sm text-[#e7e7ea]">Canvas</p>
          <p className="text-xs text-[#9a9aa4]">
            {canvasStatus === "syncing" && "Syncing…"}
            {canvasStatus === "done" && "Synced — deadlines and announcements imported."}
            {canvasStatus === "error" &&
              (canvasError?.includes("isn't configured")
                ? "Not connected yet"
                : `Sync failed: ${canvasError}`)}
            {canvasStatus === "idle" && "Tap to sync — saved on this device only."}
          </p>
        </div>
        <Button variant="ghost" onClick={syncCanvas} disabled={canvasStatus === "syncing"}>
          <RefreshCw size={13} className={canvasStatus === "syncing" ? "animate-spin" : ""} />
        </Button>
      </DecoCard>
      <p className="-mt-3 mb-5 text-[11px] text-[#76767f]">
        Synced data lives on this device only — tap the sync button again on any other
        phone or browser you use.
      </p>

      <section className="mb-6">
        <SectionTitle
          right={
            <button onClick={() => setShowCourseForm((s) => !s)} className="text-[var(--color-gold)]">
              <Plus size={16} />
            </button>
          }
        >
          Courses
        </SectionTitle>

        {showCourseForm && (
          <div className="mb-3 flex gap-2">
            <input
              autoFocus
              value={courseDraft}
              onChange={(e) => setCourseDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCourse()}
              placeholder="Course name"
              className="flex-1 rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none focus:border-[var(--color-gold)]"
            />
            <Button onClick={addCourse}>Add</Button>
          </div>
        )}

        {courses.length === 0 ? (
          <EmptyState>Add your courses to start tracking deadlines.</EmptyState>
        ) : (
          <div className="flex flex-wrap gap-2">
            {courses.map((c) => (
              <span
                key={c.id}
                className="group flex items-center gap-1.5 rounded-full px-3 py-1 text-xs"
                style={{ background: `${c.color}1a`, color: c.color, border: `1px solid ${c.color}55` }}
              >
                {c.name}
                <button onClick={() => removeCourse(c.id)} className="opacity-50 hover:opacity-100">
                  <Trash2 size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="mb-6">
        <SectionTitle
          right={
            <button
              onClick={() => setShowDeadlineForm((s) => !s)}
              className="text-[var(--color-gold)]"
              disabled={courses.length === 0}
            >
              <Plus size={16} />
            </button>
          }
        >
          Deadlines
        </SectionTitle>

        {showDeadlineForm && (
          <DecoCard className="mb-3 space-y-2">
            <select
              value={deadlineDraft.courseId}
              onChange={(e) => setDeadlineDraft((d) => ({ ...d, courseId: e.target.value }))}
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={deadlineDraft.title}
              onChange={(e) => setDeadlineDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="Problem set 3"
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
            <input
              type="date"
              value={deadlineDraft.dueDate}
              onChange={(e) => setDeadlineDraft((d) => ({ ...d, dueDate: e.target.value }))}
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
            <Button onClick={addDeadline} className="w-full">
              Add Deadline
            </Button>
          </DecoCard>
        )}

        <div className="space-y-2">
          {sortedDeadlines.length === 0 ? (
            <EmptyState>No deadlines yet.</EmptyState>
          ) : (
            sortedDeadlines.map((d) => {
              const course = courseFor(d.courseId);
              const days = daysBetween(today, d.dueDate);
              const urgent = !d.done && days <= 2;
              return (
                <div
                  key={d.id}
                  className="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2.5"
                >
                  <input
                    type="checkbox"
                    checked={d.done}
                    onChange={() => toggleDeadline(d.id)}
                    className="h-4 w-4 accent-[var(--color-gold)]"
                  />
                  <div className="flex-1">
                    <p className={`text-sm ${d.done ? "text-[#6b6b74] line-through" : "text-[#e7e7ea]"}`}>
                      {d.title}
                    </p>
                    <p className="text-[11px]" style={{ color: course?.color ?? "#9a9aa4" }}>
                      {course?.name ?? "Unknown course"}
                    </p>
                  </div>
                  <span
                    className={`text-xs ${
                      d.done ? "text-[#6b6b74]" : urgent ? "text-[#f87171]" : "text-neon-cyan"
                    }`}
                  >
                    {formatCountdown(days)}
                  </span>
                  <button onClick={() => removeDeadline(d.id)} className="text-[#76767f] hover:text-[#f87171]">
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <Megaphone size={12} /> Announcements
          </span>
        </SectionTitle>
        {announcements.length === 0 ? (
          <EmptyState>Sync Canvas above to pull in course announcements.</EmptyState>
        ) : (
          <div className="space-y-2">
            {announcements.map((a) => (
              <DecoCard key={a.id}>
                <p className="text-sm text-[#e7e7ea]">{a.title}</p>
                <p className="mt-1 text-xs text-[#9a9aa4]">{formatNiceDate(a.postedAt.slice(0, 10))}</p>
              </DecoCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
