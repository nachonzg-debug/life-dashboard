export function PalmSilhouette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 260"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M100 260 L108 140 L100 260 Z" />
      <path
        d="M104 150
           C104 150 60 130 20 100
           C55 112 90 122 104 138
           C96 100 60 60 10 40
           C60 50 100 80 108 128
           C112 82 150 44 198 36
           C158 54 120 88 112 136
           C128 98 165 78 200 90
           C162 90 128 108 112 142
           C128 118 150 112 172 118
           C148 116 124 126 108 150
           Z"
      />
    </svg>
  );
}
