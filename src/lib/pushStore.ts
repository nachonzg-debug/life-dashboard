import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { PushSubscription as WebPushSubscription } from "web-push";

/**
 * Dev-only JSON file store for push subscriptions. Works for testing on
 * your own machine; Phase 2 (real hosting) swaps this for a database row
 * per device so subscriptions survive deploys and serverless restarts.
 */
const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "push-subscriptions.json");

async function readAll(): Promise<WebPushSubscription[]> {
  try {
    const raw = await readFile(FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function addSubscription(sub: WebPushSubscription) {
  const all = await readAll();
  const next = all.filter((s) => s.endpoint !== sub.endpoint);
  next.push(sub);
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(next, null, 2));
}

export async function removeSubscription(endpoint: string) {
  const all = await readAll();
  const next = all.filter((s) => s.endpoint !== endpoint);
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(next, null, 2));
}

export async function getAllSubscriptions(): Promise<WebPushSubscription[]> {
  return readAll();
}
