import { useId } from 'react'

const BODY = 'M50 98 C100 70 200 56 290 64 C340 70 380 84 394 100 C390 112 366 120 330 122 C250 128 120 122 50 104 Z'

export default function Orca({ className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`creature creature-orca ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3240" />
          <stop offset="0.6" stopColor="#12161e" />
          <stop offset="1" stopColor="#07090d" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#dbe8ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#dbe8ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      <path d="M298 114 C290 128 278 140 262 148 C270 136 278 124 282 112 Z" fill="#07090d" />

      <g className="c-tail">
        <path d="M58 94 C44 97 34 99 26 100 C34 101 44 103 60 108 Z" fill="#12161e" />
        <path d="M30 100 C22 88 12 76 2 68 C1 66 4 64 7 66 C18 72 28 82 36 96 Z" fill="#1a202a" />
        <path d="M30 100 C22 112 12 124 2 132 C1 134 4 136 7 134 C18 128 28 118 36 104 Z" fill="#e9eef4" />
      </g>

      <path d="M190 62 C192 40 196 18 204 2 C207 -2 211 1 210 6 C210 26 214 46 232 64 Z" fill={`url(#${id}-body)`} />

      <path d={BODY} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d="M150 120 C220 124 300 122 400 106 L400 200 L100 200 Z" fill="#f2f5f8" />
        <path d="M110 114 C130 100 156 98 176 108 C156 116 132 118 110 114 Z" fill="#f2f5f8" />
        <ellipse cx="206" cy="66" rx="34" ry="7" fill="#9aa5b4" fillOpacity="0.55" />
        <ellipse cx="250" cy="74" rx="120" ry="12" fill={`url(#${id}-shine)`} />
      </g>
      <ellipse cx="336" cy="84" rx="18" ry="6" transform="rotate(-8 336 84)" fill="#f2f5f8" />
      <path d="M392 104 C376 110 356 112 340 110" stroke="#000" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="350" cy="94" r="2.6" fill="#000" />
      <circle cx="351" cy="93" r="0.8" fill="#fff" />

      <g className="c-fin">
        <path d="M290 114 C284 134 270 150 250 158 C242 160 240 152 246 146 C260 136 270 124 274 112 Z" fill="#07090d" />
      </g>
    </svg>
  )
}
