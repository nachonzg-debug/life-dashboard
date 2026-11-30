import type { Category } from "./types";

export const CATEGORY_META: Record<
  Category,
  { label: string; dot: string; text: string; bg: string; border: string }
> = {
  course: {
    label: "Courses",
    dot: "#38bdf8",
    text: "text-cyan-300",
    bg: "bg-cyan-400/10",
    border: "border-cyan-400/40",
  },
  solid: {
    label: "SOLID",
    dot: "#6366f1",
    text: "text-[#818cf8]",
    bg: "bg-amber-400/10",
    border: "border-amber-400/40",
  },
  bep: {
    label: "BEP",
    dot: "#fb7185",
    text: "text-pink-300",
    bg: "bg-pink-400/10",
    border: "border-pink-400/40",
  },
  bcg: {
    label: "BCG Case Prep",
    dot: "#7d9cff",
    text: "text-indigo-300",
    bg: "bg-indigo-400/10",
    border: "border-indigo-400/40",
  },
  football: {
    label: "Football",
    dot: "#4ade80",
    text: "text-green-300",
    bg: "bg-green-400/10",
    border: "border-green-400/40",
  },
  gym: {
    label: "Gym",
    dot: "#ef4444",
    text: "text-red-300",
    bg: "bg-red-500/10",
    border: "border-red-500/40",
  },
  friends: {
    label: "Friends",
    dot: "#f59e0b",
    text: "text-orange-300",
    bg: "bg-orange-400/10",
    border: "border-orange-400/40",
  },
  apple: {
    label: "Apple Calendar",
    dot: "#a1a1aa",
    text: "text-zinc-300",
    bg: "bg-zinc-400/10",
    border: "border-zinc-400/40",
  },
  other: {
    label: "Other",
    dot: "#9ca3af",
    text: "text-gray-300",
    bg: "bg-gray-400/10",
    border: "border-gray-400/40",
  },
};

export const CATEGORY_ORDER: Category[] = [
  "course",
  "solid",
  "bep",
  "bcg",
  "football",
  "gym",
  "friends",
  "apple",
  "other",
];
