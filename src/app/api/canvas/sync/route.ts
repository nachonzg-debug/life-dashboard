import { fetchCanvasData } from "@/lib/canvas";
import {
  CANVAS_SNAPSHOT_ANNOUNCEMENTS,
  CANVAS_SNAPSHOT_COURSES,
  CANVAS_SNAPSHOT_DEADLINES,
  CANVAS_SNAPSHOT_UPDATED_AT,
} from "@/lib/canvasSnapshot";

export async function GET() {
  if (!process.env.CANVAS_TOKEN) {
    // TU/e has personal access tokens disabled, so fall back to a manually
    // refreshed snapshot instead of the live Canvas API.
    return Response.json({
      courses: CANVAS_SNAPSHOT_COURSES,
      deadlines: CANVAS_SNAPSHOT_DEADLINES,
      announcements: CANVAS_SNAPSHOT_ANNOUNCEMENTS,
      snapshotUpdatedAt: CANVAS_SNAPSHOT_UPDATED_AT,
    });
  }

  try {
    const data = await fetchCanvasData();
    return Response.json(data);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
