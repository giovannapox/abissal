import { useId } from 'react'

const BODY = 'M56 100 C74 78 150 66 230 68 C290 70 330 78 350 90 C340 116 296 132 230 132 C150 134 74 122 56 100 Z'

const BEAK_LONG = 'M366 90 C380 90 394 94 400 98 C392 101 380 103 366 102 Z'
const BEAK_SHORT = 'M366 91 C376 92 384 95 389 98 C383 100 374 102 366 102 Z'

const VARIANTS = {
  imperador: { gold: true, chest: '#ffe7a3', beak: '#1a2232', stripe: '#ff9a3d', feet: ['#e07a34', '#b85f22'] },
  magalhaes: { headStripe: true, chestBand: true, beak: '#151b27', feet: ['#3a3a44', '#26262e'] },
  papua: { headBand: true, beak: '#ff5a2a', feet: ['#ff8a3d', '#e06a22'] },
  adelia: { eyeRing: true, short: true, beak: '#1a2232', feet: ['#f2a7a0', '#d98a84'] },
  papagaio: { puffin: true, feet: ['#ff7a2e', '#e0601c'] },
}

export default function Penguin({ variant = 'imperador', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.imperador
  return (
    <svg className={`creature creature-penguin ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4c66" />
          <stop offset="0.6" stopColor="#1a2436" />
          <stop offset="1" stopColor="#0c121e" />
        </linearGradient>
        <linearGradient id={`${id}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9dbe8" />
        </linearGradient>
        <radialGradient id={`${id}-gold`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ffd36b" />
          <stop offset="1" stopColor="#ff9a3d" />
        </radialGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d9ecff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#d9ecff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={BODY} />
          <circle cx="344" cy="94" r="28" />
        </clipPath>
      </defs>

      <path d="M244 96 C234 110 218 124 196 136 C210 120 222 106 230 92 Z" fill="#0a0f19" />

      <g className="c-tail">
        <path d={variant === 'papua' ? 'M60 96 L26 99 L60 106 Z' : 'M60 98 L38 100 L60 104 Z'} fill="#141c2b" />
        <path d="M72 112 C62 114 52 116 40 116 C46 120 58 122 74 118 Z" fill={v.feet[0]} />
        <path d="M70 106 C60 106 50 107 38 106 C44 111 56 113 72 112 Z" fill={v.feet[1]} />
      </g>

      <path d={BODY} fill={`url(#${id}-back)`} />
      <circle cx="344" cy="94" r="28" fill={`url(#${id}-back)`} />

      <g clipPath={`url(#${id}-clip)`}>
        <path d="M70 108 C150 126 260 128 330 112 C350 108 366 108 380 104 L400 200 L0 200 Z" fill={`url(#${id}-belly)`} />
        {v.chest && <ellipse cx="312" cy="120" rx="34" ry="12" fill={v.chest} fillOpacity="0.7" />}
        {v.chestBand && <path d="M338 108 C324 116 310 124 300 136" stroke="#0c121e" strokeWidth="6" strokeLinecap="round" />}
        {v.headStripe && (
          <path d="M366 84 C356 72 334 68 324 82 C316 94 320 110 334 120" stroke="#f4f8ff" strokeWidth="4" strokeLinecap="round" />
        )}
        <ellipse cx="220" cy="78" rx="120" ry="12" fill={`url(#${id}-shine)`} />
      </g>

      {v.gold && <ellipse cx="326" cy="102" rx="9" ry="15" transform="rotate(-30 326 102)" fill={`url(#${id}-gold)`} />}
      {v.headBand && <path d="M334 74 C344 67 356 69 362 78" stroke="#f4f8ff" strokeWidth="5" strokeLinecap="round" />}
      {v.puffin && <ellipse cx="348" cy="94" rx="17" ry="14" fill="#eef1f5" />}

      {v.puffin ? (
        <g>
          <path d="M362 80 C378 82 394 92 399 99 C393 106 378 114 362 116 Z" fill="#ff6a2b" />
          <path d="M362 80 C368 80 372 82 374 84 L374 113 C370 115 366 116 362 116 Z" fill="#5c6f86" />
          <path d="M377 86 L377 111" stroke="#ffd25a" strokeWidth="2.2" />
          <path d="M384 92 C388 96 390 98 391 100" stroke="#c94a1a" strokeWidth="1.4" />
        </g>
      ) : (
        <path d={v.short ? BEAK_SHORT : BEAK_LONG} fill={v.beak} />
      )}
      {v.stripe && <path d="M369 99 C380 100 390 99 398 98" stroke={v.stripe} strokeWidth="2.4" strokeLinecap="round" />}
      {v.eyeRing && <circle cx="352" cy="87" r="5.2" stroke="#ffffff" strokeWidth="2.2" />}
      {v.puffin && <circle cx="352" cy="87" r="4.4" stroke="#e8483a" strokeWidth="1.6" />}
      <circle cx="352" cy="87" r="2.6" fill="#03060b" />
      <circle cx="353" cy="86" r="0.8" fill="#ffffff" />

      <g className="c-fin">
        <path
          d="M236 90 C222 108 200 128 168 146 C162 148 160 144 164 141 C190 122 208 104 220 86 Z"
          fill="#141c2b"
        />
        <path d="M220 86 C208 104 190 122 164 141" stroke="#e8f2ff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}
