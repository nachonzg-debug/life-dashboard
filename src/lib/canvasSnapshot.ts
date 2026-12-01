import type { Announcement, Course, Deadline } from "./types";

/**
 * Manually-refreshed snapshot of this quartile's Canvas courses, used when
 * TU/e has personal access tokens disabled (no CANVAS_TOKEN available).
 * Re-scrape and update this file (via chat) whenever you want fresh data —
 * see /api/canvas/sync, which falls back to this when Canvas isn't configured.
 */
export const CANVAS_SNAPSHOT_UPDATED_AT = "2026-12-01";

export const CANVAS_SNAPSHOT_COURSES: Course[] = [
  { id: "36528", name: "Optimizing logistics network operations using simulation and digital twinning", code: "1CK130", color: "#38bdf8" },
  { id: "36332", name: "Strategic and organizational perspectives on product innovation", code: "1ZV70", color: "#fb7185" },
  { id: "36413", name: "Leadership in organizations", code: "1JK10", color: "#6366f1" },
];

export const CANVAS_SNAPSHOT_DEADLINES: Deadline[] = [
  { id: "canvas-1ck130-a3", courseId: "36528", title: "Assignment 3", dueDate: "2026-12-10", dueTime: "23:59", done: false, source: "canvas" },
  { id: "canvas-1zv70-a1", courseId: "36332", title: "Assignment 1", dueDate: "2026-12-06", dueTime: "23:59", done: false, source: "canvas" },
  { id: "canvas-1zv70-a3-pitch", courseId: "36332", title: "Assignment 3 pitch", dueDate: "2026-12-06", dueTime: "23:59", done: false, source: "canvas" },
  { id: "canvas-1zv70-a3-slides", courseId: "36332", title: "Assignment 3 slides", dueDate: "2026-12-06", dueTime: "23:59", done: false, source: "canvas" },
  { id: "canvas-1zv70-a2", courseId: "36332", title: "Assignment 2", dueDate: "2027-01-17", dueTime: "23:59", done: false, source: "canvas" },
  { id: "canvas-1jk10-a1a", courseId: "36413", title: "Assignment 1A (1JK10)", dueDate: "2026-12-04", dueTime: "17:00", done: false, source: "canvas" },
];

export const CANVAS_SNAPSHOT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "canvas-ann-1ck130-1",
    courseId: "36528",
    title: "Groups for assignments and presentation requirements",
    body: "As announced earlier, assignments 3 and 4 will be made in groups. If you have not done so yet please sign up until the evening of Tuesday December 1. After this time, we will assign the remaining students randomly to incomplete groups. Each group should prepare a 10-minute presentation on assignment 3 for the lecture on December 14.",
    postedAt: "2026-11-30T16:47:00",
    read: false,
    source: "canvas",
  },
  {
    id: "canvas-ann-1ck130-2",
    courseId: "36528",
    title: "Sign up for a group",
    body: "Assignments 3 and 4 are made in groups of 3. Please sign up under the 'People' tab.",
    postedAt: "2026-11-26T16:00:00",
    read: false,
    source: "canvas",
  },
  {
    id: "canvas-ann-1zv70-1",
    courseId: "36332",
    title: "Your Friday lecture will be ONLINE",
    body: "This coming Friday (December 4, 10:45-12:45) your lecture takes place online. Topics: introduction to Assignment 2, and organizational structures and strategic change. The session will not be recorded.",
    postedAt: "2026-11-30T17:23:00",
    read: false,
    source: "canvas",
  },
  {
    id: "canvas-ann-1zv70-2",
    courseId: "36332",
    title: "Problems in Assignment 3 Solved",
    body: "The account/login mistake for the Assignment 3 game has been fixed. Deadline extended to 6 December 2026, 23:59, with unlimited attempts on Scenario 1.",
    postedAt: "2026-11-26T09:00:00",
    read: false,
    source: "canvas",
  },
  {
    id: "canvas-ann-1jk10-1",
    courseId: "36413",
    title: "Have a startup idea? Apply to the Kickoff Accelerator by 18 December",
    body: "Kickoff Ventures' student startup accelerator is open for applications until 18 December. Free, no equity, €10K+ in grants at Demo Day.",
    postedAt: "2026-11-27T14:17:00",
    read: false,
    source: "canvas",
  },
  {
    id: "canvas-ann-1jk10-2",
    courseId: "36413",
    title: "Assignment 1A posted on Canvas + Reminder: No lecture today",
    body: "Assignment 1A description is published in the Modules folder. Deadline: Friday, December 4th. Groups are finalized.",
    postedAt: "2026-11-16T09:57:00",
    read: false,
    source: "canvas",
  },
];
