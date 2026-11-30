"use client";

import { lastNDays, minutesOnDate } from "@/lib/cfaStats";
import type { CfaLogEntry } from "@/lib/types";

export function WeeklyChart({
  log,
  targetMinutes,
  today,
}: {
  log: CfaLogEntry[];
  targetMinutes: number;
  today: string;
}) {
  const days = lastNDays(7, today);
  const values = days.map((d) => minutesOnDate(log, d));
  const max = Math.max(targetMinutes, ...values, 30);

  const width = 320;
  const height = 120;
  const barWidth = width / 7 - 10;
  const targetY = height - (targetMinutes / max) * height;

  return (
    <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full">
      <line
        x1={0}
        x2={width}
        y1={targetY}
        y2={targetY}
        stroke="#2de3e0"
        strokeDasharray="4 4"
        strokeWidth={1}
        opacity={0.6}
      />
      {days.map((d, i) => {
        const v = values[i];
        const barHeight = Math.max((v / max) * height, v > 0 ? 3 : 0);
        const x = i * (width / 7) + 5;
        const met = v >= targetMinutes && targetMinutes > 0;
        const label = new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" })[0];

        return (
          <g key={d}>
            <rect
              x={x}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              rx={2}
              fill={met ? "#d4af37" : "#7d0f22"}
              opacity={v === 0 ? 0.15 : 1}
              style={met ? { filter: "drop-shadow(0 0 4px rgba(212,175,55,0.6))" } : undefined}
            />
            {v === 0 && (
              <rect x={x} y={height - 2} width={barWidth} height={2} rx={1} fill="#3a2f28" />
            )}
            <text
              x={x + barWidth / 2}
              y={height + 16}
              textAnchor="middle"
              fontSize={10}
              fill="#8a8077"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
