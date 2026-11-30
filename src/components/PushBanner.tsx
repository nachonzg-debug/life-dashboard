"use client";

import { Bell, BellOff } from "lucide-react";
import { usePush } from "@/lib/usePush";

export function PushBanner() {
  const { status, busy, subscribe } = usePush();

  if (status === "subscribed" || status === "unsupported") return null;

  return (
    <button
      onClick={subscribe}
      disabled={busy || status === "denied"}
      className="deco-card mb-4 flex w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-60"
    >
      {status === "denied" ? (
        <BellOff size={18} className="text-[#ff6b7a]" />
      ) : (
        <Bell size={18} className="text-neon-cyan" />
      )}
      <div>
        <p className="text-sm text-[#f1e6d0]">
          {status === "denied" ? "Notifications blocked" : "Turn on push notifications"}
        </p>
        <p className="text-xs text-[#8a8077]">
          {status === "denied"
            ? "Re-enable them in your browser/phone settings to get reminders."
            : "Gym days, meetings, deadlines, CFA reminders and shopping alerts."}
        </p>
      </div>
    </button>
  );
}
