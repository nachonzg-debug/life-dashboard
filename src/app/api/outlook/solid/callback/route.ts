import { exchangeCodeForTokens } from "@/lib/outlookSolid";

function page(body: string) {
  return new Response(
    `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>
        body { font-family: system-ui, sans-serif; background: #0c0c10; color: #e7e7ea; padding: 24px; line-height: 1.5; }
        code, textarea { font-family: ui-monospace, monospace; }
        textarea { width: 100%; min-height: 80px; background: #17171d; color: #e7e7ea; border: 1px solid #333; border-radius: 10px; padding: 10px; }
        .err { color: #f87171; }
      </style>
    </head><body>${body}</body></html>`,
    { headers: { "Content-Type": "text/html" } }
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");

  if (error) {
    return page(`<h2 class="err">Sign-in failed</h2><p>${error}</p><p>${errorDescription ?? ""}</p>`);
  }
  if (!code) {
    return page(`<h2 class="err">No authorization code received.</h2>`);
  }

  const redirectUri = new URL("/api/outlook/solid/callback", req.url).toString();

  try {
    const tokens = await exchangeCodeForTokens(code, redirectUri);
    return page(`
      <h2>Connected!</h2>
      <p>Copy this refresh token and give it to Claude to add as <code>OUTLOOK_SOLID_REFRESH_TOKEN</code>:</p>
      <textarea readonly onclick="this.select()">${tokens.refresh_token}</textarea>
      <p>It won't be shown again here, but you can always redo this flow to get a new one.</p>
    `);
  } catch (err) {
    return page(`<h2 class="err">Token exchange failed</h2><p>${err instanceof Error ? err.message : "Unknown error"}</p>`);
  }
}
