import { useId } from 'react'

const VARIANTS = {
  nariz: {
    body: 'M50 98 C100 72 200 58 288 68 C318 72 338 80 350 92 C366 93 384 95 392 98 C395 100 393 103 389 104 C376 106 362 106 350 106 C334 118 304 126 262 126 C182 128 108 120 50 104 Z',
    colors: ['#5d8fb3', '#3a6a8e', '#24496a'],
    belly: ['#e6f3fa', '#a3c3d6'],
    bellyPath: 'M120 116 C200 118 290 112 400 99 L400 200 L100 200 Z',
    dorsal: 'M188 66 C194 46 204 32 222 22 C224 21 226 23 224 25 C214 38 214 52 234 68 Z',
    mouth: ['M389 103 C374 104 360 103 350 101', 'M352 101 C356 105 362 106 366 104'],
    eye: [330, 92],
    blow: [302, 68],
  },
  rotador: {
    body: 'M50 98 C100 76 200 62 284 70 C312 73 330 82 340 92 C362 94 384 96 398 98 C400 100 398 102 395 103 C378 104 360 105 342 106 C326 117 300 124 262 124 C182 126 108 118 50 104 Z',
    colors: ['#3c4a5e', '#2a3748', '#1a2433'],
    belly: ['#f2f6fa', '#c2d0dc'],
    bellyPath: 'M120 116 C200 118 290 112 400 100 L400 200 L100 200 Z',
    flank: 'M70 104 C150 94 260 92 344 98 L344 110 C260 116 150 118 70 110 Z',
    dorsal: 'M190 70 C196 50 206 36 220 26 C222 25 224 27 222 29 C214 42 214 56 232 70 Z',
    mouth: ['M395 102 C378 103 360 103 342 101'],
    eye: [322, 92],
    blow: [296, 72],
  },
  toninha: {
    body: 'M60 98 C110 74 200 62 270 70 C300 73 318 82 328 92 C350 94 380 96 398 97 C400 99 399 101 396 102 C376 103 352 104 330 106 C316 118 290 124 252 124 C176 126 112 118 60 104 Z',
    colors: ['#a09a8c', '#77705f', '#4f4a3e'],
    belly: ['#ece6d8', '#c4bba7'],
    bellyPath: 'M120 116 C200 118 290 112 400 100 L400 200 L100 200 Z',
    dorsal: 'M196 68 C200 56 210 50 222 50 C220 58 222 64 230 70 Z',
    mouth: ['M396 101 C376 102 352 103 332 101'],
    eye: [312, 94],
    blow: [282, 72],
  },
}

export default function Dolphin({ variant = 'nariz', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.nariz
  return (
    <svg className={`creature creature-dolphin ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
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
          <stop offset="0" stopColor="#e9fbff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#e9fbff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={v.body} />
        </clipPath>
      </defs>

      <path d="M290 112 C282 126 270 138 254 146 C262 134 270 122 274 110 Z" fill={v.colors[2]} />

      <g className="c-tail">
        <path d="M58 94 C44 97 34 99 26 100 C34 101 44 103 60 108 Z" fill={v.colors[1]} />
        <path d="M30 100 C22 88 12 76 2 68 C1 66 4 64 7 66 C18 72 28 82 36 96 Z" fill={v.colors[0]} />
        <path d="M30 100 C22 112 12 124 2 132 C1 134 4 136 7 134 C18 128 28 118 36 104 Z" fill={v.colors[2]} />
      </g>

      <path d={v.dorsal} fill={`url(#${id}-body)`} />

      <path d={v.body} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {v.flank && <path d={v.flank} fill="#7f93a8" />}
        <path d={v.bellyPath} fill={`url(#${id}-belly)`} />
        <ellipse cx="250" cy="78" rx="120" ry="14" fill={`url(#${id}-shine)`} />
      </g>
      {v.mouth.map((d) => (
        <path key={d} d={d} stroke={v.colors[2]} strokeWidth="1.4" strokeLinecap="round" />
      ))}
      <ellipse cx={v.blow[0]} cy={v.blow[1]} rx="3.5" ry="1.4" fill={v.colors[2]} />
      <circle cx={v.eye[0]} cy={v.eye[1]} r="3" fill="#06101c" />
      <circle cx={v.eye[0] + 1} cy={v.eye[1] - 1} r="1" fill="#f0fbff" />

      <g className="c-fin">
        <path
          d="M276 116 C268 132 254 146 236 154 C232 156 230 152 233 149 C246 138 254 126 262 114 Z"
          fill={v.colors[2]}
        />
      </g>
    </svg>
  )
}
