"use client";

import { useEffect, useMemo, useState } from "react";
import { Flame, Target, TrendingUp, RefreshCw, RotateCcw, CalendarClock } from "lucide-react";
import { v4 as uuid } from "uuid";
import { PageHeader, DecoCard, SectionTitle, Button } from "@/components/ui";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import { buildMilestonePlan, CFA_KEY_DATES, CFA_BACKUP_FINISH_ALL_TOPICS } from "@/lib/cfaMilestones";
import { currentStreak, groupPlanByTopic, paceStatus, weekTotals } from "@/lib/cfaStats";
import { daysBetween, formatCountdown, formatNiceDate } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import { WeeklyChart } from "@/components/cfa/WeeklyChart";
import { PlanBlock } from "@/components/cfa/PlanBlock";
import type { CfaLogEntry, CfaPlanDay, CfaSettings } from "@/lib/types";

const DEFAULT_SETTINGS: CfaSettings = {
  level: "I",
  examDate: "2027-05-11",
  dailyTargetMinutes: 214,
  weeklyTargetHours: 25,
};

export default function CfaPage() {
  const [settings, setSettings] = useLocalStorage<CfaSettings>(KEYS.cfaSettings, DEFAULT_SETTINGS);
  const [plan, setPlan, planHydrated] = useLocalStorage<CfaPlanDay[]>(KEYS.cfaPlan, []);
  const [log, setLog] = useLocalStorage<CfaLogEntry[]>(KEYS.cfaLog, []);
  const [showSettings, setShowSettings] = useState(false);
  const [logDraft, setLogDraft] = useState({ minutes: 60, topic: "", notes: "" });

  const today = useToday();
  const daysToExam = today ? daysBetween(today, settings.examDate) : 0;

  useEffect(() => {
    // Intentional: generates the plan once storage has hydrated and the
    // client-only clock (today) is known, rather than during render.
    if (today && planHydrated && plan.length === 0) {
      setPlan(buildMilestonePlan(today, settings.dailyTargetMinutes));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, planHydrated]);

  const blocks = useMemo(() => groupPlanByTopic(plan), [plan]);
  const streak = useMemo(() => (today ? currentStreak(log, today) : 0), [log, today]);
  const week = useMemo(() => (today ? weekTotals(log, today) : { start: "", minutes: 0, hours: 0 }), [log, today]);
  const pace = useMemo(
    () => (today ? paceStatus(plan, log, today) : { expectedMinutes: 0, loggedMinutes: 0, status: "on-pace" as const }),
    [plan, log, today]
  );
  const todaysTopic = plan.find((p) => p.date === today)?.topic ?? "";

  function regeneratePlan() {
    if (!today) return;
    setPlan(buildMilestonePlan(today, settings.dailyTargetMinutes));
  }

  function resetWeeklyStats() {
    if (!window.confirm("Clear all logged study time? This resets your streak and weekly stats (your plan stays intact).")) {
      return;
    }
    setLog([]);
  }

  function logMinutes(minutes: number) {
    if (!today) return;
    setLog((prev) => [
      ...prev,
      { id: uuid(), date: today, minutes, topic: logDraft.topic || todaysTopic, notes: logDraft.notes || undefined },
    ]);
    setLogDraft({ minutes: 60, topic: "", notes: "" });
  }

  if (!today) return null;

  return (
    <div className="px-5">
      <PageHeader
        title="CFA Prep"
        subtitle={`Level ${settings.level} · ${daysToExam > 0 ? `${daysToExam} days to exam` : "exam day"}`}
        action={
          <button onClick={() => setShowSettings((s) => !s)} className="text-[var(--color-gold)]">
            <Target size={18} />
          </button>
        }
      />

      {showSettings && (
        <DecoCard className="mb-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#b4b4bd]">
              Level
              <select
                value={settings.level}
                onChange={(e) => setSettings((s) => ({ ...s, level: e.target.value as CfaSettings["level"] }))}
                className="mt-1 w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
              >
                <option value="I">Level I</option>
                <option value="II">Level II</option>
                <option value="III">Level III</option>
              </select>
            </label>
            <label className="block text-xs text-[#b4b4bd]">
              Exam date
              <input
                type="date"
                value={settings.examDate}
                onChange={(e) => setSettings((s) => ({ ...s, examDate: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
              />
            </label>
          </div>
          <label className="block text-xs text-[#b4b4bd]">
            Weekly target (hours)
            <input
              type="number"
              value={settings.weeklyTargetHours}
              onChange={(e) => {
                const hours = Number(e.target.value) || 0;
                setSettings((s) => ({
                  ...s,
                  weeklyTargetHours: hours,
                  dailyTargetMinutes: Math.round((hours * 60) / 7),
                }));
              }}
              className="mt-1 w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
          </label>
          <p className="text-[11px] text-[#9a9aa4]">
            Regenerating replaces the day-by-day plan below with your target-date schedule
            starting today — any ticked days are lost.
          </p>
          <Button variant="ghost" onClick={regeneratePlan} className="flex w-full items-center justify-center gap-1.5">
            <RefreshCw size={13} /> Regenerate plan from today
          </Button>
        </DecoCard>
      )}

      <section className="mb-5">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <CalendarClock size={12} /> Key Dates
          </span>
        </SectionTitle>
        <DecoCard className="space-y-2.5">
          {CFA_KEY_DATES.map((d) => (
            <div key={d.label} className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-[#e7e7ea]">{d.label}</p>
                {d.note && <p className="text-[11px] text-[#9a9aa4]">{d.note}</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm text-[#c7c7cf]">{formatNiceDate(d.date)}</p>
                <p className="text-[11px] text-[#9a9aa4]">{formatCountdown(daysBetween(today, d.date))}</p>
              </div>
            </div>
          ))}
          <div className="deco-divider" />
          <p className="text-[11px] text-[#9a9aa4]">
            Backup plan: if you fall behind, finish all topics by{" "}
            <span className="text-[#c7c7cf]">{formatNiceDate(CFA_BACKUP_FINISH_ALL_TOPICS)}</span> and
            compress review/mocks.
          </p>
        </DecoCard>
      </section>

      <section className="mb-5">
        <SectionTitle>Log Today&apos;s Study</SectionTitle>
        <DecoCard>
          <p className="mb-2 text-xs text-[#9a9aa4]">Today&apos;s topic: {todaysTopic || "—"}</p>
          <div className="flex gap-2">
            {[15, 30, 60, 90].map((m) => (
              <button
                key={m}
                onClick={() => logMinutes(m)}
                className="flex-1 rounded-xl border border-[rgba(99,102,241,0.3)] py-2 text-xs text-[#c7c7cf] hover:bg-[rgba(99,102,241,0.08)]"
              >
                +{m < 60 ? `${m}m` : `${m / 60}h`}
              </button>
            ))}
          </div>
        </DecoCard>
      </section>

      <section className="mb-5">
        <SectionTitle
          right={
            <button
              onClick={resetWeeklyStats}
              className="flex items-center gap-1 text-[11px] text-[#9a9aa4] hover:text-[#f87171]"
            >
              <RotateCcw size={12} /> Reset
            </button>
          }
        >
          Weekly Stats
        </SectionTitle>
        <DecoCard>
          <WeeklyChart log={log} targetMinutes={settings.dailyTargetMinutes} today={today} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 font-display text-lg text-gold-glow">
                <Flame size={14} /> {streak}
              </p>
              <p className="text-[10px] text-[#9a9aa4]">day streak</p>
            </div>
            <div>
              <p className="font-display text-lg text-gold-glow">
                {week.hours.toFixed(1)} / {settings.weeklyTargetHours}h
              </p>
              <p className="text-[10px] text-[#9a9aa4]">this week</p>
            </div>
            <div>
              <p
                className={`flex items-center justify-center gap-1 font-display text-lg ${
                  pace.status === "behind" ? "text-[#f87171]" : "text-neon-cyan"
                }`}
              >
                <TrendingUp size={14} />{" "}
                {pace.status === "ahead" ? "Ahead" : pace.status === "on-pace" ? "On pace" : "Behind"}
              </p>
              <p className="text-[10px] text-[#9a9aa4]">vs. plan</p>
            </div>
          </div>
        </DecoCard>
      </section>

      <section className="mb-8">
        <SectionTitle>Day-by-Day Plan</SectionTitle>
        <div className="space-y-2">
          {blocks.map((b) => (
            <PlanBlock
              key={b.topic + b.dates[0]}
              topic={b.topic}
              dates={b.dates}
              plan={plan}
              today={today}
              defaultOpen={b.dates.includes(today)}
              onToggle={(date) =>
                setPlan((prev) => prev.map((p) => (p.date === date ? { ...p, done: !p.done } : p)))
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}
