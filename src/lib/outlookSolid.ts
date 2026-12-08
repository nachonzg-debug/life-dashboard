import { addDays, todayISO } from "./dates";
import type { CalendarEvent } from "./types";

const SCOPES = "offline_access Mail.Read Calendars.Read User.Read";

function isConfigured() {
  return Boolean(
    process.env.OUTLOOK_SOLID_CLIENT_ID &&
      process.env.OUTLOOK_SOLID_CLIENT_SECRET &&
      process.env.OUTLOOK_SOLID_TENANT_ID
  );
}

function tokenEndpoint() {
  return `https://login.microsoftonline.com/${process.env.OUTLOOK_SOLID_TENANT_ID}/oauth2/v2.0/token`;
}

export function authorizeUrl(redirectUri: string, state: string) {
  const params = new URLSearchParams({
    client_id: process.env.OUTLOOK_SOLID_CLIENT_ID!,
    response_type: "code",
    redirect_uri: redirectUri,
    response_mode: "query",
    scope: SCOPES,
    state,
  });
  return `https://login.microsoftonline.com/${process.env.OUTLOOK_SOLID_TENANT_ID}/oauth2/v2.0/authorize?${params.toString()}`;
}

export async function exchangeCodeForTokens(code: string, redirectUri: string) {
  const body = new URLSearchParams({
    client_id: process.env.OUTLOOK_SOLID_CLIENT_ID!,
    client_secret: process.env.OUTLOOK_SOLID_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    scope: SCOPES,
  });
  const res = await fetch(tokenEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.error || "Token exchange failed");
  }
  return data as { access_token: string; refresh_token: string; expires_in: number };
}

async function getAccessToken(): Promise<string> {
  const body = new URLSearchParams({
    client_id: process.env.OUTLOOK_SOLID_CLIENT_ID!,
    client_secret: process.env.OUTLOOK_SOLID_CLIENT_SECRET!,
    grant_type: "refresh_token",
    refresh_token: process.env.OUTLOOK_SOLID_REFRESH_TOKEN!,
    scope: SCOPES,
  });
  const res = await fetch(tokenEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.error || "Failed to refresh Outlook token");
  }
  return data.access_token as string;
}

interface GraphEvent {
  id: string;
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  isAllDay: boolean;
  location?: { displayName?: string };
  bodyPreview?: string;
  organizer?: { emailAddress?: { name?: string } };
  responseStatus?: { response: string };
}

function toLocalParts(isoNoZone: string): { date: string; time: string } {
  // Graph returns start/end in the requested timeZone (we request UTC), as a naive
  // ISO string with no offset - treat it as that wall-clock time directly.
  const [date, time] = isoNoZone.split("T");
  return { date, time: (time ?? "00:00:00").slice(0, 5) };
}

/** Fetches upcoming SOLID Outlook calendar events (meeting requests you've received/accepted)
 *  via Microsoft Graph, using a refresh token obtained once through the OAuth consent flow. */
export async function fetchSolidMeetings(): Promise<CalendarEvent[]> {
  if (!isConfigured() || !process.env.OUTLOOK_SOLID_REFRESH_TOKEN) {
    throw new Error(
      "SOLID Outlook isn't connected yet - complete the OAuth flow at /api/outlook/solid/login"
    );
  }

  const accessToken = await getAccessToken();

  const today = todayISO();
  const rangeStart = addDays(today, -7);
  const rangeEnd = addDays(today, 90);

  const params = new URLSearchParams({
    startDateTime: `${rangeStart}T00:00:00`,
    endDateTime: `${rangeEnd}T00:00:00`,
    $top: "100",
    $orderby: "start/dateTime",
  });

  const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendarView?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Prefer: 'outlook.timezone="UTC"',
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(`Graph calendarView error (${res.status}): ${data.error?.message || "unknown"}`);
  }

  const data = await res.json();
  const events: GraphEvent[] = data.value ?? [];

  return events.map((ev) => {
    const startParts = toLocalParts(ev.start.dateTime);
    const endParts = toLocalParts(ev.end.dateTime);
    return {
      id: `outlook-solid-${ev.id}`,
      title: ev.subject || "Untitled meeting",
      category: "solid" as const,
      date: startParts.date,
      time: ev.isAllDay ? undefined : startParts.time,
      endTime: ev.isAllDay ? undefined : endParts.time,
      location: ev.location?.displayName || undefined,
      notes: ev.organizer?.emailAddress?.name
        ? `Organized by ${ev.organizer.emailAddress.name}`
        : undefined,
      recurrence: "none" as const,
      source: "outlook-solid" as const,
    };
  });
}
