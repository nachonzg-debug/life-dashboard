import { fetchTopNews } from "@/lib/news";

export async function GET() {
  try {
    const news = await fetchTopNews();
    return Response.json({ news }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
