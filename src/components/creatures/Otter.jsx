import { useId } from 'react'

const BODY = 'M70 104 C90 84 170 78 250 80 C300 82 326 88 336 96 C330 112 300 122 250 124 C170 126 96 120 70 104 Z'

// Lontra-marinha boiando de costas, segurando uma concha sobre o peito.
export default function Otter({ className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`creature creature-otter ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6446" />
          <stop offset="0.6" stopColor="#5a3d28" />
          <stop offset="1" stopColor="#3a2618" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#e3d2bb" />
          <stop offset="1" stopColor="#a88b6c" />
        </radialGradient>
      </defs>

      <g className="c-tail">
        <path d="M100 94 C94 82 88 72 78 64 C76 62 78 60 81 61 C94 68 104 78 110 90 Z" fill="#3a2618" />
        <path d="M118 92 C114 80 110 70 102 62 C100 60 102 58 105 59 C116 66 124 76 128 88 Z" fill="#3a2618" />
      </g>
      <path d="M72 104 C52 102 36 100 20 98 C34 106 52 111 74 110 Z" fill="#4a3220" />

      <path d={BODY} fill={`url(#${id}-fur)`} />
      <ellipse cx="292" cy="92" rx="44" ry="13" fill="#c9a77f" fillOpacity="0.55" />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M${120 + i * 18} 88 q4 3 8 0`} stroke="#2a1a10" strokeOpacity="0.3" strokeWidth="1.2" />
      ))}

      <g className="c-fin">
        <ellipse cx="306" cy="72" rx="11" ry="7" fill="#f2c6c0" />
        <path d="M298 72 Q306 64 314 72" stroke="#c98d86" strokeWidth="1.2" />
        <path d="M302 74 Q306 69 310 74" stroke="#c98d86" strokeWidth="1" />
        <ellipse cx="296" cy="80" rx="7" ry="5" fill="#3a2618" />
        <ellipse cx="316" cy="80" rx="7" ry="5" fill="#3a2618" />
      </g>

      <circle cx="342" cy="74" r="5" fill="#8a6446" />
      <circle cx="350" cy="92" r="23" fill={`url(#${id}-face)`} />
      <ellipse cx="371" cy="88" rx="6" ry="4.5" fill="#1a110a" />
      <circle cx="356" cy="82" r="3" fill="#0a0604" />
      <circle cx="357" cy="81" r="0.9" fill="#fff" />
      <path d="M366 96 q-4 4 -9 2" stroke="#3a2618" strokeWidth="1.4" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M368 ${94 + i * 3} L392 ${90 + i * 7}`} stroke="#f4ece0" strokeOpacity="0.8" strokeWidth="0.9" />
      ))}

      <path
        className="otter-water"
        d="M0 106 C40 100 80 112 120 106 S200 100 240 106 S320 112 400 104 V200 H0 Z"
        fill="#5fd4ff"
        fillOpacity="0.14"
      />
    </svg>
  )
}
