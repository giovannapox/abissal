import { useId } from 'react'

const VARIANTS = {
  lobo: {
    body: 'M60 104 C90 80 180 70 260 72 C310 74 340 80 356 90 C372 90 388 94 394 100 C392 106 378 110 360 110 C340 120 300 128 250 128 C170 130 96 124 60 104 Z',
    colors: ['#857463', '#54473c', '#2e2720'],
    belly: ['#a8927c', '#6e5d4e'],
    fin: 'M290 118 C286 140 274 160 254 172 C248 174 246 168 250 164 C264 150 272 134 274 116 Z',
    ear: true,
    eye: [352, 90],
  },
  elefante: {
    body: 'M56 106 C80 76 170 62 256 64 C316 66 352 76 372 92 C384 100 384 112 372 118 C350 128 306 134 250 134 C164 136 92 128 56 106 Z',
    colors: ['#9a958d', '#66615a', '#3a3733'],
    belly: ['#b3aca2', '#7d776f'],
    fin: 'M286 124 C282 136 274 146 262 152 C258 154 256 150 259 147 C268 140 272 132 272 122 Z',
    trunk: true,
    scars: true,
    eye: [346, 90],
  },
}

export default function Seal({ variant = 'lobo', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.lobo
  return (
    <svg className={`creature creature-seal ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.colors[0]} />
          <stop offset="0.55" stopColor={v.colors[1]} />
          <stop offset="1" stopColor={v.colors[2]} />
        </linearGradient>
        <linearGradient id={`${id}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.belly[0]} />
          <stop offset="1" stopColor={v.belly[1]} />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6e8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff6e8" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={v.body} />
        </clipPath>
      </defs>

      <g className="c-tail">
        <path d="M64 102 C46 92 30 86 12 84 C10 84 10 87 12 88 C26 96 40 102 58 106 Z" fill={v.colors[2]} />
        <path d="M64 106 C46 112 30 120 14 126 C12 127 12 130 15 129 C30 122 44 114 60 108 Z" fill={v.colors[1]} />
      </g>

      <path d={v.body} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d="M110 120 C200 126 300 122 400 108 L400 200 L100 200 Z" fill={`url(#${id}-belly)`} />
        {v.scars &&
          [140, 180, 220, 300].map((x, i) => (
            <path key={x} d={`M${x} ${80 + (i % 2) * 8} l14 6`} stroke="#d9d2c6" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
          ))}
        <ellipse cx="230" cy="80" rx="110" ry="12" fill={`url(#${id}-shine)`} />
      </g>

      {v.ear && <path d="M336 82 C334 76 336 72 340 72 C341 76 341 80 339 84 Z" fill={v.colors[2]} />}
      {v.trunk && <path d="M372 90 C392 90 398 104 392 114 C386 122 376 118 374 108 Z" fill={v.colors[1]} />}
      {!v.trunk && <ellipse cx="389" cy="99" rx="4" ry="3" fill="#1a130e" />}

      <circle cx={v.eye[0]} cy={v.eye[1]} r="4.2" fill="#0a0806" />
      <circle cx={v.eye[0] + 1.2} cy={v.eye[1] - 1.2} r="1.2" fill="#fff" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${v.trunk ? 370 : 380} ${102 + i * 3} L${v.trunk ? 352 : 362} ${104 + i * 7}`}
          stroke="#f0e6d6"
          strokeOpacity="0.75"
          strokeWidth="0.9"
        />
      ))}

      <g className="c-fin">
        <path d={v.fin} fill={v.colors[2]} />
      </g>
    </svg>
  )
}
