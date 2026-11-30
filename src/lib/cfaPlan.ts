import { addDays, daysBetween } from "./dates";
import type { CfaPlanDay, CfaSettings } from "./types";

/** Approx. CFA curriculum topic weights by level (midpoints of the published ranges). */
const TOPIC_WEIGHTS: Record<CfaSettings["level"], { topic: string; weight: number }[]> = {
  I: [
    { topic: "Ethical & Professional Standards", weight: 16 },
    { topic: "Quantitative Methods", weight: 8 },
    { topic: "Economics", weight: 8 },
    { topic: "Financial Statement Analysis", weight: 13 },
    { topic: "Corporate Issuers", weight: 8 },
    { topic: "Equity Investments", weight: 11 },
    { topic: "Fixed Income", weight: 11 },
    { topic: "Derivatives", weight: 6 },
    { topic: "Alternative Investments", weight: 7 },
    { topic: "Portfolio Management", weight: 8 },
    { topic: "Ethics Review", weight: 4 },
  ],
  II: [
    { topic: "Ethical & Professional Standards", weight: 10 },
    { topic: "Quantitative Methods", weight: 6 },
    { topic: "Economics", weight: 7 },
    { topic: "Financial Statement Analysis", weight: 12 },
    { topic: "Corporate Issuers", weight: 7 },
    { topic: "Equity Valuation", weight: 13 },
    { topic: "Fixed Income", weight: 13 },
    { topic: "Derivatives", weight: 7 },
    { topic: "Alternative Investments", weight: 7 },
    { topic: "Portfolio Management", weight: 13 },
    { topic: "Vignette Practice", weight: 5 },
  ],
  III: [
    { topic: "Ethical & Professional Standards", weight: 8 },
    { topic: "Asset Allocation", weight: 13 },
    { topic: "Portfolio Construction", weight: 13 },
    { topic: "Performance Measurement", weight: 7 },
    { topic: "Derivatives & Risk Mgmt", weight: 11 },
    { topic: "Pathway: Private Markets / Wealth / Blended", weight: 30 },
    { topic: "Essay Practice", weight: 18 },
  ],
};

const REVIEW_SHARE = 0.15; // last ~15% of the runway is pure review/mocks
const MIN_REVIEW_DAYS = 10;

/** Builds a day-by-day plan from today through the exam date. */
export function buildCfaPlan(settings: CfaSettings, fromISO: string): CfaPlanDay[] {
  const totalDays = Math.max(daysBetween(fromISO, settings.examDate), 1);
  const reviewDays = Math.max(Math.round(totalDays * REVIEW_SHARE), Math.min(MIN_REVIEW_DAYS, totalDays));
  const studyDays = Math.max(totalDays - reviewDays, 1);

  const topics = TOPIC_WEIGHTS[settings.level];
  const totalWeight = topics.reduce((sum, t) => sum + t.weight, 0);

  const plan: CfaPlanDay[] = [];
  let dayIndex = 0;

  for (const t of topics) {
    const days = Math.max(Math.round((t.weight / totalWeight) * studyDays), 1);
    for (let i = 0; i < days && dayIndex < studyDays; i++, dayIndex++) {
      plan.push({
        date: addDays(fromISO, dayIndex),
        topic: t.topic,
        targetMinutes: settings.dailyTargetMinutes,
        done: false,
      });
    }
  }

  // Fill any rounding shortfall with the last topic before review.
  while (dayIndex < studyDays) {
    plan.push({
      date: addDays(fromISO, dayIndex),
      topic: topics[topics.length - 1].topic,
      targetMinutes: settings.dailyTargetMinutes,
      done: false,
    });
    dayIndex++;
  }

  for (let i = 0; i < totalDays - studyDays; i++, dayIndex++) {
    plan.push({
      date: addDays(fromISO, dayIndex),
      topic: "Review & Mock Exams",
      targetMinutes: settings.dailyTargetMinutes,
      done: false,
    });
  }

  return plan;
}
