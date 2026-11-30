"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Dumbbell, Mail, CheckSquare, BookOpen, ChevronRight } from "lucide-react";
import { PageHeader, DecoCard, SectionTitle, EmptyState } from "@/components/ui";
import { EventCard } from "@/components/calendar/EventCard";
import { TodoList } from "@/components/TodoList";
import { PushBanner } from "@/components/PushBanner";
import { WorldIsYours } from "@/components/WorldIsYours";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import { expandOccurrences, formatNiceDate } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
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

  const gymToday = todaysEvents.find((e) => e.category === "gym");

  function courseName(courseId: string) {
    return courses.find((c) => c.id === courseId)?.name ?? "Course";
  }

  if (!today) return null;

  return (
    <div className="px-5">
      <PageHeader
        title="Today"
        subtitle={new Date(today + "T00:00:00").toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      />

      <WorldIsYours />

      <PushBanner />

      {gymToday && (
        <DecoCard className="mb-4 flex items-center gap-3">
          <Dumbbell size={20} className="text-neon-pink" />
          <div>
            <p className="text-sm text-[#f1e6d0]">Gym day</p>
            <p className="text-xs text-[#8a8077]">
              {gymToday.time ? `At ${gymToday.time}` : "Sometime today"} — don&apos;t skip it.
            </p>
          </div>
        </DecoCard>
      )}

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/calendar" className="flex items-center text-[11px] text-[#8a8077]">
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
            <Link href="/school" className="flex items-center text-[11px] text-[#8a8077]">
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
                    <p className="text-sm text-[#f1e6d0]">{d.title}</p>
                    <p className="text-[11px] text-[#8a8077]">{courseName(d.courseId)}</p>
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
            <Link href="/cfa" className="flex items-center text-[11px] text-[#8a8077]">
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
                <p className="text-sm text-[#f1e6d0]">{todaysPlan.topic}</p>
                <p className="text-xs text-[#8a8077]">
                  Target {Math.round(todaysPlan.targetMinutes / 6) / 10}h
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-lg text-gold-glow">
                  {Math.round((todaysMinutes / 6) / 10)}h
                </p>
                <p className="text-[11px] text-[#8a8077]">logged today</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#8a8077]">
              No study plan yet. Set your level and exam date on the CFA tab.
            </p>
          )}
        </DecoCard>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <Link href="/email" className="flex items-center text-[11px] text-[#8a8077]">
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
                  <p className="text-sm text-[#f1e6d0]">{e.subject}</p>
                  <p className="text-[11px] text-[#8a8077]">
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
