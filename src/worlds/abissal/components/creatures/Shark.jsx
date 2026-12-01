import { useId } from 'react'

const VARIANTS = {
  branco: {
    body: 'M44 98 C100 72 200 60 290 68 C336 72 372 86 396 100 C380 110 350 120 300 124 C210 130 110 122 44 104 Z',
    colors: ['#8a9cad', '#56687a', '#334252'],
    belly: ['#f2f6f8', '#b9c7d1'],
    mouth: 'M332 112 C348 118 368 116 388 106',
    teeth: true,
    eye: [352, 90],
  },
  tigre: {
    body: 'M44 98 C100 72 200 60 290 68 C340 72 380 84 394 98 C392 108 370 118 300 124 C210 130 110 122 44 104 Z',
    colors: ['#8c947e', '#5e6652', '#3b4134'],
    belly: ['#efeee4', '#c5c4b4'],
    mouth: 'M336 114 C352 118 370 116 386 108',
    teeth: true,
    stripes: true,
    eye: [356, 90],
  },
  baleia: {
    body: 'M40 98 C100 70 200 58 300 62 C350 64 384 74 396 90 C398 100 394 108 386 112 C350 122 300 126 240 128 C150 130 90 122 40 104 Z',
    colors: ['#45698c', '#2b4a6a', '#1b3148'],
    belly: ['#dfe8ef', '#a9bccb'],
    mouth: 'M397 96 C394 104 388 108 378 110',
    spots: true,
    eye: [372, 96],
  },
}

export default function Shark({ variant = 'branco', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.branco
  return (
    <svg className={`creature creature-shark ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.colors[0]} />
          <stop offset="0.5" stopColor={v.colors[1]} />
          <stop offset="1" stopColor={v.colors[2]} />
        </linearGradient>
        <linearGradient id={`${id}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.belly[0]} />
          <stop offset="1" stopColor={v.belly[1]} />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={v.body} />
        </clipPath>
      </defs>

      <path d="M274 116 C268 132 258 146 240 160 C250 142 256 128 258 114 Z" fill={v.colors[2]} />

      <g className="c-tail">
        <path d="M66 92 C56 96 50 98 46 100 C50 102 56 104 70 108 Z" fill={v.colors[1]} />
        <path d="M54 98 C42 78 28 52 12 26 C10 22 14 21 17 24 C36 48 54 74 70 94 Z" fill={v.colors[0]} />
        <path
          d={variant === 'baleia'
            ? 'M54 102 C42 118 30 134 16 150 C13 152 11 149 14 146 C28 130 42 116 62 104 Z'
            : 'M54 102 C44 114 32 126 20 136 C17 138 15 135 18 132 C30 122 42 112 62 104 Z'}
          fill={v.colors[2]}
        />
      </g>

      <path d="M176 68 C186 46 196 26 208 10 C211 7 214 9 213 12 C210 32 214 52 240 66 Z" fill={`url(#${id}-body)`} />
      <path d="M92 88 C96 80 100 76 104 74 C104 80 106 84 112 86 Z" fill={v.colors[0]} />

      <path d={v.body} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path
          d="M100 116 L140 113 L150 118 L190 114 L205 120 L250 116 L262 121 L300 116 C340 112 370 108 400 100 L400 200 L100 200 Z"
          fill={`url(#${id}-belly)`}
        />
        {v.stripes &&
          Array.from({ length: 11 }).map((_, i) => (
            <path
              key={i}
              d={`M${90 + i * 22} ${74 + Math.abs(5 - i)} c-4 8 4 14 -2 24`}
              stroke="#262b20"
              strokeOpacity="0.45"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ))}
        {v.spots &&
          Array.from({ length: 70 }).map((_, i) => (
            <circle key={i} cx={60 + ((i * 37) % 320)} cy={66 + ((i * 23) % 46)} r={1.4 + (i % 3) * 0.5} fill="#f2f6fa" fillOpacity="0.8" />
          ))}
        {v.spots &&
          [84, 96].map((y) => (
            <path key={y} d={`M60 ${y + 6} C160 ${y - 6} 260 ${y - 10} 380 ${y - 4}`} stroke="#e6eef5" strokeOpacity="0.35" strokeWidth="1.5" />
          ))}
        <ellipse cx="240" cy="76" rx="120" ry="12" fill={`url(#${id}-shine)`} />
      </g>
      {[296, 304, 312, 320, 328].map((x) => (
        <path
          key={x}
          d={`M${x} 86 C${x - 4} 96 ${x - 4} 104 ${x} 114`}
          stroke="#1b2530"
          strokeOpacity="0.5"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      ))}
      <path d={v.mouth} stroke="#1b2530" strokeWidth="1.8" strokeLinecap="round" />
      {v.teeth && <path d="M352 114 l3 4 l3 -4 l3 4 l3 -4 l3 3" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.9" />}
      <circle cx={v.eye[0]} cy={v.eye[1]} r="3.2" fill="#05080c" />
      <circle cx={v.eye[0] + 1} cy={v.eye[1] - 1} r="0.9" fill="#ffffff" />

      <path d="M150 122 C146 130 140 136 132 140 C138 132 140 126 140 122 Z" fill={v.colors[2]} />

      <g className="c-fin">
        <path
          d="M268 116 C260 136 246 156 222 174 C218 176 216 172 219 169 C236 150 246 134 250 118 Z"
          fill={v.colors[2]}
        />
      </g>
    </svg>
  )
}
