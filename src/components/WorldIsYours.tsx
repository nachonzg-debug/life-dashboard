export function WorldIsYours() {
  return (
    <div className="deco-card relative mb-5 overflow-hidden px-4 py-5">
      <svg
        viewBox="0 0 360 170"
        className="mx-auto h-auto w-full max-w-[360px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="balloonGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3d675" />
            <stop offset="100%" stopColor="#d4af37" />
          </linearGradient>
        </defs>

        {/* trailing banner */}
        <path
          d="M20 46 L120 38 L120 58 L20 66 Z"
          fill="none"
          stroke="#2de3e0"
          strokeWidth="1.5"
          opacity="0.8"
        />
        <text
          x="70"
          y="56"
          textAnchor="middle"
          fontSize="9"
          fontFamily="var(--font-display), serif"
          letterSpacing="1"
          fill="#2de3e0"
        >
          THE WORLD
        </text>

        {/* balloon envelope */}
        <g>
          <path
            d="M180 10
               C 215 10 238 38 238 68
               C 238 96 212 112 180 112
               C 148 112 122 96 122 68
               C 122 38 145 10 180 10 Z"
            fill="url(#balloonGold)"
            opacity="0.15"
          />
          <path
            d="M180 10
               C 215 10 238 38 238 68
               C 238 96 212 112 180 112
               C 148 112 122 96 122 68
               C 122 38 145 10 180 10 Z"
            fill="none"
            stroke="url(#balloonGold)"
            strokeWidth="2"
          />
          {/* panel lines */}
          <path d="M180 10 C 165 40 165 85 180 112" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.6" />
          <path d="M180 10 C 195 40 195 85 180 112" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.6" />
          <path d="M152 22 C 145 45 148 85 165 106" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.4" />
          <path d="M208 22 C 215 45 212 85 195 106" fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.4" />
        </g>

        {/* rigging */}
        <line x1="150" y1="108" x2="165" y2="132" stroke="#d4af37" strokeWidth="1" />
        <line x1="210" y1="108" x2="195" y2="132" stroke="#d4af37" strokeWidth="1" />
        <line x1="180" y1="112" x2="180" y2="132" stroke="#d4af37" strokeWidth="1" />

        {/* basket */}
        <rect x="163" y="132" width="34" height="18" rx="3" fill="none" stroke="#ff2bd6" strokeWidth="1.5" />

        {/* second banner segment */}
        <path
          d="M240 46 L340 38 L340 58 L240 66 Z"
          fill="none"
          stroke="#ff2bd6"
          strokeWidth="1.5"
          opacity="0.8"
        />
        <text
          x="290"
          y="56"
          textAnchor="middle"
          fontSize="9"
          fontFamily="var(--font-display), serif"
          letterSpacing="1"
          fill="#ff2bd6"
        >
          IS YOURS
        </text>
      </svg>
    </div>
  );
}
