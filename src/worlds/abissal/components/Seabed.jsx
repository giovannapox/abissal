const KELP = [
  { x: 60, h: 210, d: 0 },
  { x: 95, h: 150, d: -1.2 },
  { x: 230, h: 120, d: -2.4 },
  { x: 520, h: 90, d: -0.8 },
  { x: 880, h: 130, d: -3.1 },
  { x: 1160, h: 220, d: -1.7 },
  { x: 1205, h: 170, d: -0.4 },
  { x: 1250, h: 110, d: -2.2 },
  { x: 1390, h: 160, d: -1.1 },
]

function kelpPath(x, h) {
  const b = 260
  return `M${x} ${b} C${x - 18} ${b - h * 0.3} ${x + 18} ${b - h * 0.6} ${x - 4} ${b - h}`
}

export default function Seabed({ className = '' }) {
  return (
    <div className={`seabed ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="seabed-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b2c4d" />
            <stop offset="1" stopColor="#041226" />
          </linearGradient>
          <linearGradient id="seabed-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#06182f" />
            <stop offset="1" stopColor="#020812" />
          </linearGradient>
          <linearGradient id="kelp" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#0f3b3a" />
            <stop offset="1" stopColor="#2a7a68" />
          </linearGradient>
        </defs>

        <path
          d="M0 170 C120 140 220 160 340 150 C460 140 520 110 640 128 C760 146 860 120 980 134 C1100 148 1220 118 1440 140 L1440 260 L0 260 Z"
          fill="url(#seabed-far)"
          opacity="0.7"
        />

        {KELP.map((k, i) => (
          <g key={i} className="kelp" style={{ animationDelay: `${k.d}s` }}>
            <path d={kelpPath(k.x, k.h)} stroke="url(#kelp)" strokeWidth="5" strokeLinecap="round" fill="none" />
            {Array.from({ length: Math.floor(k.h / 34) }).map((_, j) => {
              const ly = 260 - 30 - j * 32
              const side = j % 2 ? 1 : -1
              return (
                <ellipse
                  key={j}
                  cx={k.x + side * 11}
                  cy={ly}
                  rx="13"
                  ry="5"
                  transform={`rotate(${side * -35} ${k.x + side * 11} ${ly})`}
                  fill="#1f5f52"
                  opacity="0.85"
                />
              )
            })}
          </g>
        ))}

        <g className="coral" opacity="0.9">
          <path d="M700 230 C690 200 680 190 670 170 M700 230 C700 200 708 180 704 160 M700 230 C712 206 726 196 736 178" stroke="#ff7aa8" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M330 236 C322 214 312 206 304 192 M330 236 C334 212 344 200 350 186" stroke="#ffb36b" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="670" cy="170" r="5" fill="#ff7aa8" opacity="0.6" />
          <circle cx="704" cy="160" r="5" fill="#ff7aa8" opacity="0.6" />
          <circle cx="736" cy="178" r="5" fill="#ff7aa8" opacity="0.6" />
        </g>

        <path
          d="M0 222 C80 206 160 214 240 220 C330 228 380 204 470 210 C580 218 640 236 760 230 C880 224 960 206 1080 214 C1200 222 1300 236 1440 222 L1440 260 L0 260 Z"
          fill="url(#seabed-near)"
        />
        <ellipse cx="420" cy="228" rx="60" ry="18" fill="#030c18" />
        <ellipse cx="1010" cy="226" rx="80" ry="22" fill="#030c18" />
      </svg>
    </div>
  )
}
