# Vice Life — Personal Life Dashboard

An installable PWA (install it to your phone's home screen) with an 80s
Miami-crime-boss theme: black, deep red, gold, neon pink/cyan, art-deco
lines. Six tabs: Today, Calendar, School, Email, CFA Prep, Kitchen.

## What's done (Phase 1)

Everything works locally right now, no accounts needed yet:

- All 6 tabs, fully functional, data saved on your device (localStorage)
- Calendar with add/edit/delete, recurring events (daily/weekly/biweekly),
  colour-coded by category
- To-do list, school courses/deadlines/countdowns, email keyword prefs
- CFA Level I plan auto-built backward from your exam date, with daily
  logging, streak, weekly chart, and pace-vs-plan status
- Kitchen pantry list + recipe matching from what you have
- Installable (manifest + service worker), works offline for pages you've
  visited, push-notification plumbing wired up (VAPID keys generated into
  `.env.local` — keep that file private, it's already git-ignored)

### Try it now

```bash
npm install
npm run dev
```

Open the "Network" URL it prints (e.g. `http://192.168.x.x:3000`) **on your
phone**, while your phone is on the same Wi-Fi as this computer, then use
your browser's "Add to Home Screen" / install option. That's enough to test
the whole app as a real installed PWA today — notifications will request
permission but won't survive the computer sleeping until Phase 2 (hosting).

## Roadmap — what's left, in order

### Phase 2 — Put it online (so it works anywhere, and push notifications actually fire)
1. Push this folder to a **GitHub** repo (free account at github.com if you
   don't have one).
2. Create a **Vercel** account (free, at vercel.com) with "Continue with
   GitHub", then "Add New Project" → import this repo. Vercel auto-detects
   Next.js — just click Deploy.
3. In the Vercel project's Settings → Environment Variables, copy in the
   three values currently in `.env.local` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`,
   `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`).
4. Swap the dev-only pantry/push JSON file store for **Vercel Postgres** (a
   few free-tier clicks in the Vercel dashboard) so data survives restarts
   and scheduled reminders (gym days, deadlines, CFA nudge, shopping) can
   run on a daily Vercel Cron job instead of only "while the app is open."
5. Re-install the PWA from your real `https://your-app.vercel.app` URL.

### Phase 3 — Canvas (deadlines & announcements)
1. In Canvas, go to Account → Settings → **New access token** → copy it.
2. Add it as a `CANVAS_TOKEN` environment variable (and `CANVAS_BASE_URL`,
   e.g. `https://yourschool.instructure.com`).
3. I'll wire up a scheduled sync that pulls your courses, assignments and
   announcements into the School tab automatically.

### Phase 4 — Outlook (both inboxes — university & SOLID, both Microsoft 365)
1. Go to **portal.azure.com** → Azure Active Directory → App registrations →
   New registration (name it anything, e.g. "Vice Life").
2. Under "Authentication," add a redirect URI
   `https://your-app.vercel.app/api/auth/callback/microsoft`.
3. Under "API permissions," add Microsoft Graph delegated permissions:
   `Calendars.Read`, `Mail.Read`.
4. Under "Certificates & secrets," create a client secret and copy it.
5. Give me the Application (client) ID, the client secret, and your tenant
   setup, and I'll wire up sign-in for both accounts (you'll sign in twice —
   once per inbox — since they're separate Microsoft accounts) and the
   calendar/email sync.

### Phase 5 — Kitchen photo recognition
1. Get an API key at **console.anthropic.com** (the same company as this
   assistant) — free credits to start, pay-as-you-go after.
2. Add it as `ANTHROPIC_API_KEY`.
3. I'll add a camera/upload button that sends the photo to Claude's vision
   API, parses out grocery items, and adds them to your pantry list — plus
   shopping-timing estimates based on how fast each item tends to get used.

---

Come back any time and say "let's do Phase 2" (etc.) and I'll walk you
through each click.
