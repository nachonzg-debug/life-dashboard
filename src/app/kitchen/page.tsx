"use client";

import { useMemo, useState } from "react";
import { Camera, Plus, Trash2, ChefHat, AlertTriangle } from "lucide-react";
import { v4 as uuid } from "uuid";
import { PageHeader, DecoCard, SectionTitle, EmptyState, Button } from "@/components/ui";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { KEYS } from "@/lib/storageKeys";
import { daysBetween, formatCountdown } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import { matchRecipes } from "@/lib/recipes";
import type { PantryItem } from "@/lib/types";

export default function KitchenPage() {
  const [pantry, setPantry] = useLocalStorage<PantryItem[]>(KEYS.pantry, []);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ name: "", quantity: "", runOutDate: "" });

  const today = useToday();

  function addItem() {
    if (!draft.name.trim()) return;
    setPantry((prev) => [
      ...prev,
      {
        id: uuid(),
        name: draft.name.trim(),
        quantity: draft.quantity.trim() || "1",
        category: "pantry",
        addedAt: new Date().toISOString(),
        estimatedRunOutDate: draft.runOutDate || undefined,
        lowStock: false,
      },
    ]);
    setDraft({ name: "", quantity: "", runOutDate: "" });
    setShowAdd(false);
  }

  function removeItem(id: string) {
    setPantry((prev) => prev.filter((p) => p.id !== id));
  }

  function toggleLowStock(id: string) {
    setPantry((prev) => prev.map((p) => (p.id === id ? { ...p, lowStock: !p.lowStock } : p)));
  }

  const runningOut = useMemo(
    () =>
      !today
        ? []
        : pantry.filter(
            (p) => p.lowStock || (p.estimatedRunOutDate && daysBetween(today, p.estimatedRunOutDate) <= 2)
          ),
    [pantry, today]
  );

  const recipeMatches = useMemo(() => matchRecipes(pantry.map((p) => p.name)), [pantry]);

  if (!today) return null;

  return (
    <div className="px-5">
      <PageHeader title="Kitchen" subtitle="Pantry, recipes and shopping timing." />

      <DecoCard className="mb-5 flex items-center gap-3 opacity-80">
        <Camera size={18} className="text-neon-cyan" />
        <div className="flex-1">
          <p className="text-sm text-[#e7e7ea]">Photo → pantry list</p>
          <p className="text-xs text-[#9a9aa4]">
            Snap your groceries and auto-detect items — Phase 5 setup step.
          </p>
        </div>
        <Button variant="ghost" disabled>
          Soon
        </Button>
      </DecoCard>

      {runningOut.length > 0 && (
        <section className="mb-5">
          <SectionTitle>
            <span className="flex items-center gap-1.5 text-[#f87171]">
              <AlertTriangle size={12} /> Running Low — Go Shopping
            </span>
          </SectionTitle>
          <div className="space-y-1.5">
            {runningOut.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-[rgba(239,68,68,0.1)] px-3 py-2">
                <span className="text-sm text-[#e7e7ea]">{p.name}</span>
                <span className="text-xs text-[#f87171]">
                  {p.estimatedRunOutDate ? formatCountdown(daysBetween(today, p.estimatedRunOutDate)) : "marked low"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-6">
        <SectionTitle
          right={
            <button onClick={() => setShowAdd((s) => !s)} className="text-[var(--color-gold)]">
              <Plus size={16} />
            </button>
          }
        >
          Pantry
        </SectionTitle>

        {showAdd && (
          <DecoCard className="mb-3 space-y-2">
            <input
              autoFocus
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="Item name (e.g. rice)"
              className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={draft.quantity}
                onChange={(e) => setDraft((d) => ({ ...d, quantity: e.target.value }))}
                placeholder="Quantity (e.g. 2 bags)"
                className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
              />
              <input
                type="date"
                value={draft.runOutDate}
                onChange={(e) => setDraft((d) => ({ ...d, runOutDate: e.target.value }))}
                className="w-full rounded-xl border border-[rgba(99,102,241,0.3)] bg-black/40 px-3 py-2 text-sm text-[#e7e7ea] outline-none"
              />
            </div>
            <p className="text-[11px] text-[#9a9aa4]">
              Run-out date is optional — set it and we&apos;ll flag it here as it approaches.
            </p>
            <Button onClick={addItem} className="w-full">
              Add Item
            </Button>
          </DecoCard>
        )}

        {pantry.length === 0 ? (
          <EmptyState>Pantry&apos;s empty — add what you&apos;ve got.</EmptyState>
        ) : (
          <div className="space-y-1.5">
            {pantry.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl bg-black/20 px-3 py-2">
                <button
                  onClick={() => toggleLowStock(p.id)}
                  className={`h-2.5 w-2.5 rounded-full ${p.lowStock ? "bg-[#f87171]" : "bg-[#35353c]"}`}
                  title="Toggle low stock"
                />
                <div className="flex-1">
                  <p className="text-sm text-[#e7e7ea]">{p.name}</p>
                  <p className="text-[11px] text-[#9a9aa4]">{p.quantity}</p>
                </div>
                <button onClick={() => removeItem(p.id)} className="text-[#76767f] hover:text-[#f87171]">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <ChefHat size={12} /> Recipe Ideas
          </span>
        </SectionTitle>
        {recipeMatches.length === 0 ? (
          <EmptyState>Add a few pantry items to get recipe ideas.</EmptyState>
        ) : (
          <div className="space-y-2">
            {recipeMatches.slice(0, 5).map(({ recipe, have, total, missing }) => (
              <DecoCard key={recipe.id}>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#e7e7ea]">{recipe.name}</p>
                  <span className="text-xs text-neon-cyan">
                    {have}/{total} · {recipe.minutes}m
                  </span>
                </div>
                {missing.length > 0 && (
                  <p className="mt-1 text-[11px] text-[#9a9aa4]">Missing: {missing.join(", ")}</p>
                )}
              </DecoCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
