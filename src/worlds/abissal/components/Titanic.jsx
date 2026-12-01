import { useId } from 'react'

/** A proa do Titanic encravada no fundo do mar, iluminada por um submersível. */
export default function Titanic({ className = '' }) {
  const id = useId().replace(/:/g, '')
  const hull =
    'M40 100 L47 110 L39 120 L49 131 L41 143 L51 156 L45 172 L334 170 C342 150 352 122 376 84 C330 88 200 94 40 100 Z'
  return (
    <svg className={`titanic ${className}`} viewBox="0 0 400 220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-hull`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a24" />
          <stop offset="0.45" stopColor="#1d1514" />
          <stop offset="1" stopColor="#0e0a0a" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9f0ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#d9f0ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-silt`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3b4650" stopOpacity="0.8" />
          <stop offset="1" stopColor="#3b4650" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={hull} />
        </clipPath>
      </defs>

      {/* fachos de luz do submersível */}
      <path className="titanic-beam" d="M368 26 L150 170 L300 196 Z" fill={`url(#${id}-beam)`} />
      <path className="titanic-beam slow" d="M372 30 L330 190 L400 176 Z" fill={`url(#${id}-beam)`} opacity="0.6" />
      <g className="titanic-sub">
        <ellipse cx="380" cy="20" rx="16" ry="9" fill="#e9c46a" />
        <rect x="372" y="8" width="12" height="6" rx="2" fill="#d4ad4f" />
        <circle cx="368" cy="24" r="2.4" fill="#fff" />
        <circle cx="374" cy="27" r="2" fill="#fff" />
      </g>

      {/* casco */}
      <path d={hull} fill={`url(#${id}-hull)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M${60 + i * 18} 96 q3 30 -2 76`} stroke="#7a3f1e" strokeOpacity="0.28" strokeWidth={3 + (i % 3)} />
        ))}
        <path d="M40 132 L360 120" stroke="#5a3a2a" strokeOpacity="0.5" strokeWidth="1" />
      </g>
      <path d="M40 100 C200 94 330 88 376 84" stroke="#9a6a4a" strokeWidth="1.6" />
      {Array.from({ length: 15 }).map((_, i) => (
        <circle key={i} cx={66 + i * 18} cy={112 - i * 0.9} r="2.1" fill="#070404" stroke="#8a5a3c" strokeWidth="0.8" />
      ))}

      {/* restos da superestrutura e amurada */}
      <path d="M72 99 L74 82 L168 78 L170 96 Z" fill="#241a17" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={82 + i * 12} y="84" width="6" height="7" fill="#070404" />
      ))}
      <path d="M300 89 C330 87 356 86 376 84" stroke="#b4805a" strokeWidth="0.8" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${300 + i * 9} ${89 - i * 0.6} v-8`} stroke="#b4805a" strokeWidth="0.7" />
      ))}
      <path d="M300 81 C330 79 356 78 376 76" stroke="#b4805a" strokeWidth="0.8" />

      {/* mastro tombado e âncora */}
      <path d="M220 94 L338 60" stroke="#5a3a2a" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M300 71 L306 62" stroke="#5a3a2a" strokeWidth="1.6" />
      <path d="M338 112 v12 m-5 -2 q5 6 10 0 m-5 -12 h-4 h8" stroke="#6a4a3a" strokeWidth="1.4" fill="none" />

      {/* estalactites de ferrugem */}
      {[72, 110, 150, 196, 240, 286, 326].map((x, i) => (
        <path
          key={x}
          className="rusticle"
          d={`M${x} ${118 - i} q2 8 0 ${12 + (i % 3) * 4}`}
          stroke="#b0602c"
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ animationDelay: `${-i * 0.5}s` }}
        />
      ))}

      {/* fundo do mar e sedimento */}
      <ellipse cx="190" cy="176" rx="190" ry="16" fill={`url(#${id}-silt)`} className="titanic-silt" />
      <path d="M0 184 C60 172 120 178 180 174 C260 168 330 160 400 172 V220 H0 Z" fill="#11171d" />
      <path d="M0 196 C80 188 160 194 240 190 C320 186 360 192 400 190" stroke="#1d262e" strokeWidth="2" />

      {[40, 120, 210, 290, 350].map((x, i) => (
        <circle key={x} className="titanic-snow" cx={x} cy={30 + ((i * 37) % 90)} r="1.3" fill="#e0f2ff" style={{ animationDelay: `${-i * 1.6}s` }} />
      ))}
    </svg>
  )
}
