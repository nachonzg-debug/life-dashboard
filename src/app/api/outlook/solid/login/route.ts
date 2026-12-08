import { authorizeUrl } from "@/lib/outlookSolid";
import { randomUUID } from "crypto";

export async function GET(req: Request) {
  const redirectUri = new URL("/api/outlook/solid/callback", req.url).toString();
  const state = randomUUID();
  const url = authorizeUrl(redirectUri, state);
  return Response.redirect(url, 307);
}
