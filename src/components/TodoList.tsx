"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuid } from "uuid";
import type { Todo } from "@/lib/types";
import { EmptyState } from "@/components/ui";

export function TodoList({
  todos,
  setTodos,
}: {
  todos: Todo[];
  setTodos: (updater: Todo[] | ((prev: Todo[]) => Todo[])) => void;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    if (!draft.trim()) return;
    setTodos((prev) => [
      { id: uuid(), title: draft.trim(), done: false, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setDraft("");
  }

  function toggle(id: string) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function remove(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const sorted = [...todos].sort((a, b) => Number(a.done) - Number(b.done));

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add a to-do..."
          className="flex-1 rounded-xl border border-[rgba(212,175,55,0.3)] bg-black/40 px-3 py-2 text-sm text-[#f1e6d0] outline-none focus:border-[var(--color-gold)]"
        />
        <button
          onClick={add}
          className="rounded-xl bg-[var(--color-gold)] px-3 text-black hover:bg-[var(--color-gold-bright)]"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        {sorted.length === 0 ? (
          <EmptyState>Nothing on your list. Nice.</EmptyState>
        ) : (
          sorted.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2"
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
                className="h-4 w-4 accent-[var(--color-gold)]"
              />
              <span
                className={`flex-1 text-sm ${
                  t.done ? "text-[#5c5349] line-through" : "text-[#f1e6d0]"
                }`}
              >
                {t.title}
              </span>
              <button onClick={() => remove(t.id)} className="text-[#6b625a] hover:text-[#ff6b7a]">
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
