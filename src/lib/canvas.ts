import type { Announcement, Course, Deadline } from "./types";

interface CanvasCourse {
  id: number;
  name: string;
  course_code: string;
}

interface CanvasAssignment {
  id: number;
  name: string;
  due_at: string | null;
}

interface CanvasAnnouncement {
  id: number;
  title: string;
  message: string | null;
  posted_at: string | null;
  created_at: string;
  context_code: string;
}

function isConfigured() {
  return Boolean(process.env.CANVAS_BASE_URL && process.env.CANVAS_TOKEN);
}

async function canvasFetch<T>(path: string): Promise<T> {
  const base = process.env.CANVAS_BASE_URL!.replace(/\/+$/, "");
  const res = await fetch(`${base}/api/v1${path}`, {
    headers: { Authorization: `Bearer ${process.env.CANVAS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Canvas API error (${res.status}) on ${path}`);
  }
  return res.json();
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchCanvasData(): Promise<{
  courses: Course[];
  deadlines: Deadline[];
  announcements: Announcement[];
}> {
  if (!isConfigured()) {
    throw new Error("Canvas isn't configured yet — set CANVAS_BASE_URL and CANVAS_TOKEN");
  }

  const COURSE_COLORS = ["#38bdf8", "#fb7185", "#6366f1", "#7d9cff", "#4ade80", "#f59e0b"];

  const rawCourses = await canvasFetch<CanvasCourse[]>(
    "/courses?enrollment_state=active&per_page=50"
  );

  const courses: Course[] = rawCourses.map((c, i) => ({
    id: String(c.id),
    name: c.name,
    code: c.course_code,
    color: COURSE_COLORS[i % COURSE_COLORS.length],
  }));

  const deadlines: Deadline[] = [];
  for (const course of rawCourses) {
    let assignments: CanvasAssignment[] = [];
    try {
      assignments = await canvasFetch<CanvasAssignment[]>(
        `/courses/${course.id}/assignments?per_page=100&order_by=due_at`
      );
    } catch {
      continue;
    }
    for (const a of assignments) {
      if (!a.due_at) continue;
      deadlines.push({
        id: `canvas-${a.id}`,
        courseId: String(course.id),
        title: a.name,
        dueDate: a.due_at.slice(0, 10),
        dueTime: a.due_at.slice(11, 16),
        done: false,
        source: "canvas",
      });
    }
  }

  const announcements: Announcement[] = [];
  if (rawCourses.length > 0) {
    const contextCodes = rawCourses.map((c) => `context_codes[]=course_${c.id}`).join("&");
    try {
      const anns = await canvasFetch<CanvasAnnouncement[]>(
        `/announcements?${contextCodes}&per_page=30`
      );
      for (const an of anns) {
        const courseId = an.context_code.replace("course_", "");
        announcements.push({
          id: `canvas-${an.id}`,
          courseId,
          title: an.title,
          body: an.message ? stripHtml(an.message).slice(0, 400) : "",
          postedAt: an.posted_at || an.created_at,
          read: false,
          source: "canvas",
        });
      }
    } catch {
      // announcements are a bonus; a failure here shouldn't break courses/deadlines
    }
  }

  return { courses, deadlines, announcements };
}
