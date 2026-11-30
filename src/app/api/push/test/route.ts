import { getAllSubscriptions, removeSubscription } from "@/lib/pushStore";
import { getWebPush } from "@/lib/webpush";

export async function POST() {
  const webpush = getWebPush();
  const subs = await getAllSubscriptions();

  if (subs.length === 0) {
    return Response.json({ error: "No push subscription yet — enable notifications first." }, { status: 400 });
  }

  const payload = JSON.stringify({
    title: "Vice Life",
    body: "Test notification — push is working.",
    url: "/",
  });

  const results = await Promise.allSettled(
    subs.map((sub) => webpush.sendNotification(sub, payload))
  );

  await Promise.all(
    results.map((r, i) =>
      r.status === "rejected" ? removeSubscription(subs[i].endpoint) : Promise.resolve()
    )
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  return Response.json({ ok: true, sent, total: subs.length });
}
