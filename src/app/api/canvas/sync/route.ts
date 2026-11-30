import { fetchCanvasData } from "@/lib/canvas";

export async function GET() {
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
