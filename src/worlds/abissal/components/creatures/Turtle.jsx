import { useId } from 'react'

const SHELL = 'M110 110 C120 60 200 40 260 54 C300 64 320 88 322 110 C290 122 160 124 110 110 Z'

const VARIANTS = {
  verde: { shell: ['#7d9650', '#4e6a2c', '#2f4219'], skin: '#6f8a6a', skinDark: '#4a5f47', plastron: '#e6dca8' },
  pente: { shell: ['#c8873a', '#8a5220', '#4f2a0e'], skin: '#9a7a54', skinDark: '#6a4f32', plastron: '#ecd9a6', hook: true, blotches: true },
  couro: { shell: ['#3f4a58', '#232b36', '#11161d'], skin: '#2c3440', skinDark: '#1a2029', plastron: '#c9cdd4', ridges: true, long: true },
}

export default function Turtle({ variant = 'verde', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.verde
  const frontFin = v.long
    ? 'M296 112 C280 138 246 170 190 192 C180 195 176 188 184 182 C228 160 262 134 276 110 Z'
    : 'M296 112 C280 134 250 160 206 178 C198 180 196 174 202 170 C236 152 262 132 276 110 Z'

  return (
    <svg className={`creature creature-turtle ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={v.shell[0]} />
          <stop offset="0.55" stopColor={v.shell[1]} />
          <stop offset="1" stopColor={v.shell[2]} />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffbe6" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fffbe6" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={SHELL} />
        </clipPath>
      </defs>

      <path d="M280 116 C270 136 252 150 230 160 C246 144 258 130 266 114 Z" fill={v.skinDark} />

      <g className="c-tail">
        <path d="M128 114 C112 122 96 130 78 134 C74 128 90 118 116 108 Z" fill={v.skin} />
        <path d="M112 112 L96 114 L112 118 Z" fill={v.skinDark} />
      </g>

      <path d="M118 110 C170 124 280 124 318 112 C300 124 260 132 210 132 C160 132 130 124 118 110 Z" fill={v.plastron} />
      <path d="M310 98 C330 92 350 88 368 90 C386 92 394 100 392 108 C388 116 370 118 352 114 C336 112 322 114 312 116 Z" fill={v.skin} />
      {v.hook && <path d="M386 104 C394 106 396 112 390 116 C388 112 386 110 382 110 Z" fill={v.skinDark} />}
      {[
        [340, 96],
        [352, 94],
        [330, 104],
        [362, 100],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill={v.skinDark} fillOpacity="0.6" />
      ))}
      <path d="M392 108 C384 110 376 110 368 108" stroke={v.skinDark} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="372" cy="98" r="3" fill="#0a0d08" />
      <circle cx="373" cy="97" r="0.9" fill="#fff" />

      <path d={SHELL} fill={`url(#${id}-shell)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {v.ridges ? (
          <>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M114 ${108 - i * 3} C150 ${80 - i * 10} 230 ${56 - i * 6} 320 ${100 - i * 4}`} stroke="#8fa0b4" strokeOpacity="0.45" strokeWidth="2" />
            ))}
            {Array.from({ length: 30 }).map((_, i) => (
              <circle key={i} cx={130 + ((i * 41) % 180)} cy={62 + ((i * 19) % 46)} r="1.3" fill="#e2e8f0" fillOpacity="0.55" />
            ))}
          </>
        ) : (
          <>
            {[160, 205, 250, 292].map((x) => (
              <path key={x} d={`M${x} 114 C${x - 4} 96 ${x + 2} 76 ${x + 8} 50`} stroke="#000" strokeOpacity="0.35" strokeWidth="1.6" />
            ))}
            <path d="M118 98 C170 84 250 80 318 98" stroke="#000" strokeOpacity="0.3" strokeWidth="1.6" />
            {v.blotches &&
              Array.from({ length: 14 }).map((_, i) => (
                <ellipse key={i} cx={130 + ((i * 47) % 180)} cy={64 + ((i * 13) % 40)} rx="9" ry="4" fill="#2a1406" fillOpacity="0.35" transform={`rotate(${(i * 37) % 60 - 30} ${130 + ((i * 47) % 180)} ${64 + ((i * 13) % 40)})`} />
              ))}
          </>
        )}
        <ellipse cx="220" cy="62" rx="90" ry="14" fill={`url(#${id}-shine)`} />
      </g>

      <g className="c-fin">
        <path d={frontFin} fill={v.skin} />
        <path d="M276 110 C262 132 236 152 202 170" stroke={v.skinDark} strokeOpacity="0.6" strokeWidth="1.4" />
      </g>
    </svg>
  )
}
