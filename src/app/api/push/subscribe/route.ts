import { addSubscription, removeSubscription } from "@/lib/pushStore";

export async function POST(req: Request) {
  const sub = await req.json();
  if (!sub?.endpoint) {
    return Response.json({ error: "Invalid subscription" }, { status: 400 });
  }
  await addSubscription(sub);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { endpoint } = await req.json();
  if (!endpoint) {
    return Response.json({ error: "Missing endpoint" }, { status: 400 });
  }
  await removeSubscription(endpoint);
  return Response.json({ ok: true });
}
