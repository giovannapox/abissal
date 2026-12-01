import { useId } from 'react'

// Peixes ósseos vistos de lado, nadando para a direita.

const CLOWN_BODY = 'M320 100 C318 70 282 50 220 50 C160 50 114 70 96 100 C114 130 160 150 220 150 C282 150 318 130 320 100 Z'

function Clown({ id }) {
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={CLOWN_BODY} />
        </clipPath>
      </defs>
      <g className="c-tail">
        <path d="M102 100 C84 80 70 68 56 64 C64 84 64 116 56 136 C70 132 84 120 102 100 Z" fill="#ff7a1a" stroke="#141414" strokeWidth="4" />
      </g>
      <path d="M140 60 C160 30 236 26 268 56 Z" fill="#ff7a1a" stroke="#141414" strokeWidth="4" />
      <path d="M170 142 C180 168 216 172 236 148 Z" fill="#ff7a1a" stroke="#141414" strokeWidth="4" />
      <path d={CLOWN_BODY} fill="#ff7a1a" />
      <g clipPath={`url(#${id}-clip)`}>
        {[
          'M266 40 C254 80 254 120 266 160 L292 160 C280 120 280 80 292 40 Z',
          'M186 40 C178 80 178 120 186 160 L214 160 C206 120 206 80 214 40 Z',
          'M110 40 C104 80 104 120 110 160 L128 160 C122 120 122 80 128 40 Z',
        ].map((d) => (
          <path key={d} d={d} fill="#ffffff" stroke="#141414" strokeWidth="4" />
        ))}
        <ellipse cx="220" cy="72" rx="90" ry="10" fill="#ffffff" fillOpacity="0.18" />
      </g>
      <path d={CLOWN_BODY} stroke="#141414" strokeOpacity="0.5" strokeWidth="2" />
      <g className="c-fin">
        <path d="M252 112 C238 120 228 134 226 146 C242 140 254 128 258 116 Z" fill="#ff9a3d" stroke="#141414" strokeWidth="3" />
      </g>
      <circle cx="298" cy="88" r="8" fill="#141414" />
      <circle cx="300" cy="86" r="2.4" fill="#ffffff" />
      <path d="M318 104 q-6 4 -12 2" stroke="#141414" strokeWidth="2" />
    </>
  )
}

function Seahorse({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d98a1c" />
          <stop offset="1" stopColor="#ffc94a" />
        </linearGradient>
      </defs>
      <path d="M204 154 C206 176 196 192 178 192 C162 192 156 176 166 168 C174 162 186 168 182 178" stroke="#e8a12e" strokeWidth="9" strokeLinecap="round" fill="none" />
      <g className="c-fin">
        <path d="M192 96 C176 96 164 106 162 118 C170 120 182 118 192 114 Z" fill="#ffe08a" fillOpacity="0.75" stroke="#d98a1c" strokeWidth="1.5" />
      </g>
      <path
        d="M200 30 C214 20 232 24 236 38 L268 40 C273 42 273 50 268 52 L238 56 C236 66 230 72 224 76 C246 90 252 120 238 140 C230 152 216 160 204 158 C194 156 188 146 190 134 C194 110 196 92 190 74 C184 58 186 40 200 30 Z"
        fill={`url(#${id}-body)`}
      />
      {[[78, 32], [90, 46], [102, 52], [114, 54], [126, 50], [138, 42], [148, 30]].map(([y, w]) => (
        <path key={y} d={`M193 ${y} q${w / 2} 5 ${w} 0`} stroke="#b86e12" strokeOpacity="0.55" strokeWidth="1.6" fill="none" />
      ))}
      <path d="M200 30 L196 14 L206 22 L210 10 L216 24 Z" fill="#e8a12e" />
      {[[214, 96], [224, 116], [206, 128], [218, 136]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#fff6d6" />
      ))}
      <circle cx="222" cy="38" r="5" fill="#2a1606" />
      <circle cx="223.5" cy="36.5" r="1.5" fill="#ffffff" />
    </>
  )
}

function Puffer() {
  const spines = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2)
  return (
    <>
      <g className="c-tail">
        <path d="M146 100 C134 88 124 82 112 80 C116 92 116 108 112 120 C124 118 134 112 146 100 Z" fill="#c9a76a" />
      </g>
      {spines.map((a) => (
        <path
          key={a}
          d={`M${210 + Math.cos(a) * 62} ${100 + Math.sin(a) * 62} L${210 + Math.cos(a) * 80} ${100 + Math.sin(a) * 80}`}
          stroke="#e9dcc0"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx="210" cy="100" r="66" fill="#d8bb82" />
      <path d="M146 112 C160 160 260 162 274 112 C250 134 170 134 146 112 Z" fill="#f6f0e2" />
      {[[180, 70], [214, 58], [244, 76], [196, 96], [170, 100], [232, 98]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={6} fill="#6b5233" fillOpacity="0.7" />
      ))}
      <ellipse cx="206" cy="66" rx="40" ry="12" fill="#ffffff" fillOpacity="0.18" />
      <g className="c-fin">
        <path d="M228 112 C220 120 216 130 218 138 C228 134 234 124 234 114 Z" fill="#e9dcc0" />
      </g>
      <circle cx="252" cy="84" r="13" fill="#1d3a2a" />
      <circle cx="252" cy="84" r="9" fill="#0b0f0c" />
      <circle cx="255" cy="80" r="3" fill="#ffffff" />
      <path d="M276 104 C282 104 284 110 278 112 C274 112 272 108 276 104 Z" fill="#8a6a3e" />
    </>
  )
}

const GROUPER_BODY = 'M330 104 C330 70 290 46 220 44 C160 42 110 60 82 90 L82 112 C110 142 160 158 220 156 C290 154 330 136 330 104 Z'

function Grouper({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a5a3a" />
          <stop offset="1" stopColor="#9a9060" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={GROUPER_BODY} />
        </clipPath>
      </defs>
      <g className="c-tail">
        <path d="M90 100 C74 70 52 62 38 68 C32 90 32 112 38 134 C52 140 74 130 90 100 Z" fill="#6a6644" />
      </g>
      <path d="M140 54 C150 34 170 30 180 40 C190 28 206 26 214 38 C226 28 244 30 252 46 Z" fill="#5a5636" />
      <path d="M150 148 C160 168 190 172 200 154 Z" fill="#6a6644" />
      <path d={GROUPER_BODY} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {[[130, 80, 22], [180, 110, 26], [240, 76, 20], [270, 120, 18], [210, 138, 16], [150, 130, 14], [300, 88, 12]].map(([x, y, r]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#2f2e1c" fillOpacity="0.45" />
        ))}
        <ellipse cx="210" cy="60" rx="100" ry="10" fill="#ffffff" fillOpacity="0.12" />
      </g>
      <path d="M330 104 L344 114 C334 124 318 124 308 118 Z" fill="#7a724a" />
      <path d="M308 118 C318 122 332 120 342 114" stroke="#2f2e1c" strokeWidth="2" />
      <g className="c-fin">
        <path d="M250 110 C236 118 228 132 228 144 C244 138 256 126 260 114 Z" fill="#8a8256" />
      </g>
      <circle cx="298" cy="84" r="6" fill="#1a1a10" />
      <circle cx="299.5" cy="82.5" r="1.8" fill="#ffffff" />
    </>
  )
}

const TUNA_BODY = 'M352 100 C342 78 300 62 232 60 C170 60 122 80 96 100 C122 120 170 140 232 140 C300 138 342 122 352 100 Z'

function Tuna({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f2450" />
          <stop offset="0.45" stopColor="#2c4f86" />
          <stop offset="0.6" stopColor="#c6d2de" />
          <stop offset="1" stopColor="#eef2f6" />
        </linearGradient>
      </defs>
      <g className="c-tail">
        <path d="M104 100 C88 86 72 62 54 38 C62 64 66 84 76 100 C66 116 62 136 54 162 C72 138 88 114 104 100 Z" fill="#14295a" />
      </g>
      <path d="M220 62 C230 40 254 34 266 44 C262 52 258 58 256 64 Z" fill="#14295a" />
      <path d="M178 64 C182 50 196 44 204 48 L200 62 Z" fill="#c9a43a" />
      <path d="M178 136 C182 150 196 156 204 152 L200 138 Z" fill="#c9a43a" />
      <path d={TUNA_BODY} fill={`url(#${id}-body)`} />
      {[116, 130, 144, 158].map((x) => (
        <g key={x}>
          <path d={`M${x} ${88 - (x - 116) * 0.25} l6 -7 l4 7 Z`} fill="#f2c230" />
          <path d={`M${x} ${112 + (x - 116) * 0.25} l6 7 l4 -7 Z`} fill="#f2c230" />
        </g>
      ))}
      <path d="M120 100 L330 100" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="2" />
      <g className="c-fin">
        <path d="M290 104 C270 108 246 112 222 112 C246 118 270 118 292 112 Z" fill="#1d3466" />
      </g>
      <circle cx="324" cy="92" r="6" fill="#0a0f1a" />
      <circle cx="325.5" cy="90.5" r="1.8" fill="#ffffff" />
      <path d="M352 100 L336 104" stroke="#0a0f1a" strokeOpacity="0.6" strokeWidth="1.6" />
    </>
  )
}

function Mola({ id }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-body`} cx="0.6" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#c9d3dc" />
          <stop offset="1" stopColor="#7d8b98" />
        </radialGradient>
      </defs>
      <g className="c-fin">
        <path d="M200 52 C196 30 192 12 188 2 C200 2 214 14 228 48 Z" fill="#6d7a87" />
        <path d="M200 148 C196 170 192 188 188 198 C200 198 214 186 228 152 Z" fill="#6d7a87" />
      </g>
      <path d="M152 50 C132 60 140 72 128 82 C138 92 126 104 136 114 C126 126 140 138 150 150 Z" fill="#9aa7b3" />
      <path d="M150 50 C200 36 270 42 302 72 C316 88 316 112 302 128 C270 158 200 164 150 150 C138 130 138 70 150 50 Z" fill={`url(#${id}-body)`} />
      {[[196, 80], [236, 112], [262, 70], [214, 130], [180, 112]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#ffffff" fillOpacity="0.22" />
      ))}
      <path d="M262 104 C258 112 256 120 258 126 C266 120 270 112 268 104 Z" fill="#8a97a3" />
      <circle cx="282" cy="86" r="7" fill="#1a2028" />
      <circle cx="284" cy="84" r="2.2" fill="#ffffff" />
      <path d="M308 96 C314 98 314 104 308 106 Z" fill="#5a6672" />
    </>
  )
}

const KINDS = { palhaco: Clown, cavalo: Seahorse, baiacu: Puffer, mero: Grouper, atum: Tuna, lua: Mola }

export default function Fish({ variant = 'palhaco', className = '' }) {
  const id = useId().replace(/:/g, '')
  const C = KINDS[variant]
  return (
    <svg className={`creature creature-fish fish-${variant} ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      {C && <C id={id} />}
    </svg>
  )
}
