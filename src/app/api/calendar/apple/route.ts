import { fetchAppleCalendarEvents } from "@/lib/appleCalendar";

export async function GET() {
  try {
    const events = await fetchAppleCalendarEvents();
    return Response.json({ events });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
