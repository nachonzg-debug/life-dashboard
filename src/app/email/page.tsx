"use client";

import { useState } from "react";
import { Link2, Plus, Trash2, Mail } from "lucide-react";
import { v4 as uuid } from "uuid";
import { PageHeader, DecoCard, SectionTitle, EmptyState, Button } from "@/components/ui";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import type { EmailAccountPrefs, EmailNotification } from "@/lib/types";

const DEFAULT_PREFS: EmailAccountPrefs[] = [
  {
    account: "university",
    label: "University (Microsoft 365)",
    provider: "microsoft365",
    connected: false,
    importantSenders: [],
    importantKeywords: ["deadline", "exam", "cancelled", "urgent"],
  },
  {
    account: "solid",
    label: "SOLID (Microsoft 365)",
    provider: "microsoft365",
    connected: false,
    importantSenders: [],
    importantKeywords: ["urgent", "asap", "meeting moved"],
  },
];

export default function EmailPage() {
  const [prefs, setPrefs] = useLocalStorage<EmailAccountPrefs[]>(KEYS.emailPrefs, DEFAULT_PREFS);
  const [notifications, setNotifications] = useLocalStorage<EmailNotification[]>(
    KEYS.emailNotifications,
    []
  );
  const [keywordDraft, setKeywordDraft] = useState<Record<string, string>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ account: "university" as "university" | "solid", from: "", subject: "" });

  function addKeyword(account: string) {
    const word = (keywordDraft[account] ?? "").trim();
    if (!word) return;
    setPrefs((prev) =>
      prev.map((p) =>
        p.account === account ? { ...p, importantKeywords: [...p.importantKeywords, word] } : p
      )
    );
    setKeywordDraft((d) => ({ ...d, [account]: "" }));
  }

  function removeKeyword(account: string, word: string) {
    setPrefs((prev) =>
      prev.map((p) =>
        p.account === account
          ? { ...p, importantKeywords: p.importantKeywords.filter((k) => k !== word) }
          : p
      )
    );
  }

  function addNotification() {
    if (!draft.from.trim() || !draft.subject.trim()) return;
    setNotifications((prev) => [
      {
        id: uuid(),
        account: draft.account,
        from: draft.from.trim(),
        subject: draft.subject.trim(),
        receivedAt: new Date().toISOString(),
        read: false,
        important: true,
      },
      ...prev,
    ]);
    setDraft({ account: "university", from: "", subject: "" });
    setShowAdd(false);
  }

  function toggleRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }

  function removeNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="px-5">
      <PageHeader title="Email" subtitle="University & SOLID inboxes, watched for what matters." />

      <section className="mb-6 space-y-3">
        {prefs.map((p) => (
          <DecoCard key={p.account}>
            <div className="flex items-center gap-3">
              <Link2 size={18} className="text-neon-cyan" />
              <div className="flex-1">
                <p className="text-sm text-[#e7e7ea]">{p.label}</p>
                <p className="text-xs text-[#9a9aa4]">
                  {p.connected ? "Connected" : "Not connected — Phase 4 setup step"}
                </p>
              </div>
              <Button variant="ghost" disabled>
                {p.connected ? "Connected" : "Soon"}
              </Button>
            </div>

            <div className="deco-divider my-3" />

            <p className="mb-1.5 text-xs text-[#b4b4bd]">Flag as important when subject/body contains:</p>
            <div className="flex flex-wrap gap-1.5">
              {p.importantKeywords.map((k) => (
                <span
                  key={k}
                  className="flex items-center gap-1 rounded-full border border-[rgba(99,102,241,0.3)] px-2 py-0.5 text-[11px] text-[#c7c7cf]"
                >
                  {k}
                  <button onClick={() => removeKeyword(p.account, k)} className="opacity-50 hover:opacity-100">
                    <Trash2 size={10} />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={keywordDraft[p.account] ?? ""}
                onChange={(e) => setKeywordDraft((d) => ({ ...d, [p.account]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addKeyword(p.account)}
                placeholder="add keyword"
                className="flex-1 rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-2.5 py-1.5 text-xs text-[#e7e7ea] outline-none"
              />
              <button onClick={() => addKeyword(p.account)} className="text-[var(--color-gold)]">
                <Plus size={16} />
              </button>
            </div>
          </DecoCard>
        ))}
      </section>

      <section className="mb-8">
        <SectionTitle
          right={
            <button onClick={() => setShowAdd((s) => !s)} className="text-[var(--color-gold)]">
              <Plus size={16} />
            </button>
          }
        >
          Important Emails
        </SectionTitle>

        {showAdd && (
          <DecoCard className="mb-3 space-y-2">
            <select
              value={draft.account}
              onChange={(e) => setDraft((d) => ({ ...d, account: e.target.value as "university" | "solid" }))}
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            >
              <option value="university">University</option>
              <option value="solid">SOLID</option>
            </select>
            <input
              value={draft.from}
              onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
              placeholder="From"
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
            <input
              value={draft.subject}
              onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))}
              placeholder="Subject"
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
            <Button onClick={addNotification} className="w-full">
              Add
            </Button>
          </DecoCard>
        )}

        <p className="mb-2 text-xs text-[#9a9aa4]">
          Manual for now — Phase 4 wires this up to your real inboxes automatically.
        </p>

        <div className="space-y-2">
          {notifications.length === 0 ? (
            <EmptyState>No important emails logged.</EmptyState>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2">
                <Mail size={14} className={n.read ? "text-[#76767f]" : "text-neon-pink"} />
                <button className="flex-1 text-left" onClick={() => toggleRead(n.id)}>
                  <p className={`text-sm ${n.read ? "text-[#76767f] line-through" : "text-[#e7e7ea]"}`}>
                    {n.subject}
                  </p>
                  <p className="text-[11px] text-[#9a9aa4]">
                    {n.from} · {n.account === "university" ? "University" : "SOLID"}
                  </p>
                </button>
                <button onClick={() => removeNotification(n.id)} className="text-[#76767f] hover:text-[#f87171]">
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
