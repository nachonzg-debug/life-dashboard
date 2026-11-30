export type Category =
  | "course"
  | "solid"
  | "bep"
  | "bcg"
  | "football"
  | "gym"
  | "friends"
  | "apple"
  | "other";

export type Recurrence = "none" | "daily" | "weekly" | "biweekly";

export interface CalendarEvent {
  id: string;
  title: string;
  category: Category;
  date: string; // ISO date, YYYY-MM-DD (first occurrence if recurring)
  time?: string; // HH:mm, optional (all-day if omitted)
  endTime?: string;
  location?: string;
  notes?: string;
  recurrence: Recurrence;
  recurrenceDays?: number[]; // 0=Sun..6=Sat, for weekly/biweekly
  recurrenceUntil?: string; // ISO date, inclusive end of recurrence
  source: "manual" | "canvas" | "outlook-solid" | "outlook-university" | "apple";
  remindMinutesBefore?: number;
}

export interface Todo {
  id: string;
  title: string;
  done: boolean;
  dueDate?: string;
  category?: Category;
  createdAt: string;
}

export interface Course {
  id: string;
  name: string;
  code?: string;
  color: string;
}

export interface Deadline {
  id: string;
  courseId: string;
  title: string;
  dueDate: string; // ISO date
  dueTime?: string;
  done: boolean;
  source: "manual" | "canvas";
}

export interface Announcement {
  id: string;
  courseId: string;
  title: string;
  body: string;
  postedAt: string;
  read: boolean;
  source: "manual" | "canvas";
}

export interface EmailAccountPrefs {
  account: "university" | "solid";
  label: string;
  provider: "microsoft365";
  connected: boolean;
  importantSenders: string[];
  importantKeywords: string[];
}

export interface EmailNotification {
  id: string;
  account: "university" | "solid";
  from: string;
  subject: string;
  receivedAt: string;
  read: boolean;
  important: boolean;
}

export interface CfaLogEntry {
  id: string;
  date: string; // ISO date
  minutes: number;
  topic?: string;
  notes?: string;
}

export interface CfaPlanDay {
  date: string; // ISO date
  topic: string;
  targetMinutes: number;
  done: boolean;
}

export interface CfaSettings {
  level: "I" | "II" | "III";
  examDate: string; // ISO date
  dailyTargetMinutes: number;
  weeklyTargetHours: number;
}

export interface PantryItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  addedAt: string;
  estimatedRunOutDate?: string;
  lowStock: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: string[];
  minutes: number;
}

export interface NotificationPrefs {
  gymDays: boolean;
  upcomingMeetings: boolean;
  deadlines: boolean;
  importantEmail: boolean;
  cfaReminder: boolean;
  cfaReminderTime: string; // HH:mm
  shoppingReminder: boolean;
}
