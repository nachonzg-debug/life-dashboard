import { addDays } from "./dates";
import type { CfaPlanDay } from "./types";

export interface CfaMilestone {
  topic: string;
  /** Target finish date for this topic (inclusive). */
  endDate: string;
}

/** Your actual Level I plan, paced at 25h/week — target dates, not proportional weights. */
export const CFA_MILESTONES: CfaMilestone[] = [
  { topic: "Financial Statement Analysis", endDate: "2026-12-09" },
  { topic: "Equity Investments", endDate: "2026-12-29" },
  { topic: "Fixed Income", endDate: "2027-01-19" },
  { topic: "Derivatives", endDate: "2027-01-26" },
  { topic: "Alternative Investments", endDate: "2027-02-03" },
  { topic: "Portfolio Management", endDate: "2027-02-15" },
  { topic: "Ethics", endDate: "2027-02-25" },
  { topic: "Consolidation & Review", endDate: "2027-04-18" },
  { topic: "Mock Exams", endDate: "2027-05-09" },
  { topic: "Light Review & Rest", endDate: "2027-05-10" },
];

/** Backup/contingency checkpoint if you fall behind the per-topic targets above. */
export const CFA_BACKUP_FINISH_ALL_TOPICS = "2027-04-11";

export interface CfaKeyDate {
  label: string;
  date: string;
  note?: string;
}

/** Fixed CFA Institute deadlines — these don't move. */
export const CFA_KEY_DATES: CfaKeyDate[] = [
  { label: "Scheduling deadline", date: "2027-02-16", note: "Book your exact exam date and test center" },
  { label: "Last day to change exam date", date: "2027-04-30" },
  { label: "Exam window", date: "2027-05-11", note: "Through May 17, 2027" },
];

export function buildMilestonePlan(
  fromISO: string,
  dailyTargetMinutes: number,
  milestones: CfaMilestone[] = CFA_MILESTONES
): CfaPlanDay[] {
  const plan: CfaPlanDay[] = [];
  let cursor = fromISO;

  for (const m of milestones) {
    while (cursor <= m.endDate) {
      plan.push({ date: cursor, topic: m.topic, targetMinutes: dailyTargetMinutes, done: false });
      cursor = addDays(cursor, 1);
    }
  }

  return plan;
}
