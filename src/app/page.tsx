"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Dumbbell, Mail, CheckSquare, BookOpen, ChevronRight, Users, LineChart } from "lucide-react";
import { DecoCard, SectionTitle, EmptyState } from "@/components/ui";
import { EventCard } from "@/components/calendar/EventCard";
import { TodoList } from "@/components/TodoList";
import { PushBanner } from "@/components/PushBanner";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import { expandOccurrences, formatNiceDate } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import { useGreeting } from "@/lib/useGreeting";
import { gymForDate } from "@/lib/gym";
import type {
  CalendarEvent,
  Course,
  Deadline,
  EmailNotification,
  Todo,
  CfaLogEntry,
  CfaPlanDay,
} from "@/lib/types";

export default function TodayPage() {
  const [events] = useLocalStorage<CalendarEvent[]>(KEYS.events, []);
  const [todos, setTodos] = useLocalStorage<Todo[]>(KEYS.todos, []);
  const [courses] = useLocalStorage<Course[]>(KEYS.courses, []);
  const [deadlines] = useLocalStorage<Deadline[]>(KEYS.deadlines, []);
  const [emailNotifications] = useLocalStorage<EmailNotification[]>(KEYS.emailNotifications, []);
  const [cfaPlan] = useLocalStorage<CfaPlanDay[]>(KEYS.cfaPlan, []);
  const [cfaLog] = useLocalStorage<CfaLogEntry[]>(KEYS.cfaLog, []);

  const today = useToday();

  const todaysEvents = useMemo(() => {
    if (!today) return [];
    const out: CalendarEvent[] = [];
    for (const ev of events) {
      if (expandOccurrences(ev, today, today).length > 0) out.push(ev);
    }
    return out.sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
  }, [events, today]);

  const dueSoon = useMemo(
    () =>
      !today
        ? []
        : deadlines
            .filter((d) => !d.done && d.dueDate >= today)
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
            .slice(0, 4),
    [deadlines, today]
  );

  const importantEmails = useMemo(
    () => emailNotifications.filter((e) => e.important && !e.read).slice(0, 4),
    [emailNotifications]
  );

  const todaysPlan = cfaPlan.find((d) => d.date === today);
  const todaysMinutes = cfaLog
    .filter((l) => l.date === today)
    .reduce((sum, l) => sum + l.minutes, 0);

  const gymWorkout = today ? gymForDate(today) : null;

  function courseName(courseId: string) {
    return courses.find((c) => c.id === courseId)?.name ?? "Course";
  }

  const greeting = useGreeting();
  const openTodos = useMemo(() => todos.filter((t) => !t.done), [todos]);

  if (!today) return null;

  const cfaTargetHours = todaysPlan ? Math.round((todaysPlan.targetMinutes / 6)) / 10 : null;
  const cfaLoggedHours = Math.round((todaysMinutes / 6)) / 10;

  return (
    <div className="px-5">
      <header className="pt-8 pb-5">
        <h1 className="font-display text-3xl font-semibold text-[#f2f2f4]">
          {greeting ?? "Hello"}
        </h1>
        <p className="mt-1 text-sm text-[#9a9aa4]">
          {new Date(today + "T00:00:00").toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </header>

      <PushBanner />

      <section className="mb-5">
        <SectionTitle>Daily Brief</SectionTitle>
        <DecoCard className="space-y-4">
          <div className="flex items-center gap-3">
            <LineChart size={18} className="shrink-0 text-neon-cyan" />
            <div className="flex-1">
              <p className="text-sm text-[#e7e7ea]">CFA Study</p>
              <p className="text-xs text-[#9a9aa4]">
                {cfaTargetHours
                  ? `${cfaLoggedHours}h logged of ${cfaTargetHours}h target${
                      todaysPlan ? ` · ${todaysPlan.topic}` : ""
                    }`
                  : "No study plan yet — set it up on the CFA tab."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users size={18} className="mt-0.5 shrink-0 text-neon-pink" />
            <div className="flex-1">
              <p className="text-sm text-[#e7e7ea]">Meetings</p>
              {todaysEvents.length === 0 ? (
                <p className="text-xs text-[#9a9aa4]">Nothing on the calendar today.</p>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {todaysEvents.map((ev) => (
                    <li key={ev.id} className="text-xs text-[#9a9aa4]">
                      {ev.time ? `${ev.time} — ` : ""}
                      {ev.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckSquare size={18} className="mt-0.5 shrink-0 text-[var(--color-gold-bright)]" />
            <div className="flex-1">
              <p className="text-sm text-[#e7e7ea]">To-Do</p>
              {openTodos.length === 0 ? (
                <p className="text-xs text-[#9a9aa4]">Nothing on your list. Nice.</p>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {openTodos.slice(0, 5).map((t) => (
                    <li key={t.id} className="text-xs text-[#9a9aa4]">
                      {t.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Dumbbell size={18} className="shrink-0 text-green-400" />
            <div className="flex-1">
              <p className="text-sm text-[#e7e7ea]">Gym</p>
              <p className="text-xs text-[#9a9aa4]">{gymWorkout ?? "Rest day"}</p>
            </div>
          </div>
        </DecoCard>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/calendar" className="flex items-center text-[11px] text-[#9a9aa4]">
              Calendar <ChevronRight size={12} />
            </Link>
          }
        >
          Today&apos;s Schedule
        </SectionTitle>
        <div className="space-y-2">
          {todaysEvents.length === 0 ? (
            <EmptyState>Nothing scheduled today.</EmptyState>
          ) : (
            todaysEvents.map((ev) => <EventCard key={ev.id} event={ev} />)
          )}
        </div>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/school" className="flex items-center text-[11px] text-[#9a9aa4]">
              School <ChevronRight size={12} />
            </Link>
          }
        >
          Due Soon
        </SectionTitle>
        <div className="space-y-2">
          {dueSoon.length === 0 ? (
            <EmptyState>No upcoming deadlines logged.</EmptyState>
          ) : (
            dueSoon.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl bg-black/20 px-3 py-2">
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-cyan-300" />
                  <div>
                    <p className="text-sm text-[#e7e7ea]">{d.title}</p>
                    <p className="text-[11px] text-[#9a9aa4]">{courseName(d.courseId)}</p>
                  </div>
                </div>
                <span className="text-xs text-neon-cyan">{formatNiceDate(d.dueDate)}</span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/cfa" className="flex items-center text-[11px] text-[#9a9aa4]">
              CFA <ChevronRight size={12} />
            </Link>
          }
        >
          CFA Study Block
        </SectionTitle>
        <DecoCard>
          {todaysPlan ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#e7e7ea]">{todaysPlan.topic}</p>
                <p className="text-xs text-[#9a9aa4]">
                  Target {Math.round(todaysPlan.targetMinutes / 6) / 10}h
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-lg text-gold-glow">
                  {Math.round((todaysMinutes / 6) / 10)}h
                </p>
                <p className="text-[11px] text-[#9a9aa4]">logged today</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#9a9aa4]">
              No study plan yet. Set your level and exam date on the CFA tab.
            </p>
          )}
        </DecoCard>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/email" className="flex items-center text-[11px] text-[#9a9aa4]">
              Email <ChevronRight size={12} />
            </Link>
          }
        >
          Important Unread
        </SectionTitle>
        <div className="space-y-2">
          {importantEmails.length === 0 ? (
            <EmptyState>Inbox is quiet.</EmptyState>
          ) : (
            importantEmails.map((e) => (
              <div key={e.id} className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2">
                <Mail size={14} className="text-neon-pink" />
                <div className="flex-1">
                  <p className="text-sm text-[#e7e7ea]">{e.subject}</p>
                  <p className="text-[11px] text-[#9a9aa4]">
                    {e.from} · {e.account === "university" ? "University" : "SOLID"}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <CheckSquare size={12} /> To-Do
          </span>
        </SectionTitle>
        <TodoList todos={todos} setTodos={setTodos} />
      </section>
    </div>
  );
}
