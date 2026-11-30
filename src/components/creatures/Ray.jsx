import { useId } from 'react'

const MANTA_BODY =
  'M332 100 C326 72 300 44 250 18 C232 9 214 8 212 18 C208 46 186 74 150 90 C136 96 124 98 118 100 C124 102 136 104 150 110 C186 126 208 154 212 182 C214 192 232 191 250 182 C300 156 326 128 332 100 Z'
const CHITA_BODY =
  'M326 100 C320 76 296 52 252 30 C236 22 222 22 220 30 C214 54 190 78 156 92 C144 96 136 98 130 100 C136 102 144 104 156 108 C190 122 214 146 220 170 C222 178 236 178 252 170 C296 148 320 124 326 100 Z'

// Raias desenhadas vistas de cima, "voando" para a direita.
export default function Ray({ variant = 'manta', className = '' }) {
  const id = useId().replace(/:/g, '')
  const manta = variant !== 'chita'
  return (
    <svg className={`creature creature-ray ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-body`} cx="0.65" cy="0.5" r="0.7">
          <stop offset="0" stopColor={manta ? '#3e4b63' : '#3a3f52'} />
          <stop offset="1" stopColor={manta ? '#151c2a' : '#151824'} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={manta ? MANTA_BODY : CHITA_BODY} />
        </clipPath>
      </defs>

      <g className="c-tail">
        {manta ? (
          <path d="M122 99 L20 98.5 L20 101.5 L122 101 Z" fill="#151c2a" />
        ) : (
          <>
            <path d="M134 99.2 L-40 99.6 L-40 100.4 L134 100.8 Z" fill="#151824" />
            <path d="M120 100 L106 96 L106 104 Z" fill="#c9cfdb" />
          </>
        )}
      </g>

      <g className="c-wing">
        <path d={manta ? MANTA_BODY : CHITA_BODY} fill={`url(#${id}-body)`} />
        <g clipPath={`url(#${id}-clip)`}>
          {manta ? (
            <>
              <path d="M300 72 C276 58 252 46 230 40 C248 56 262 70 272 88 Z" fill="#e9eef5" fillOpacity="0.9" />
              <path d="M300 128 C276 142 252 154 230 160 C248 144 262 130 272 112 Z" fill="#e9eef5" fillOpacity="0.9" />
            </>
          ) : (
            Array.from({ length: 46 }).map((_, i) => (
              <circle key={i} cx={150 + ((i * 41) % 170)} cy={30 + ((i * 29) % 140)} r={2 + (i % 3)} fill="#f4f6fb" fillOpacity="0.85" />
            ))
          )}
          <ellipse cx="250" cy="100" rx="80" ry="10" fill="#ffffff" fillOpacity="0.1" />
        </g>
      </g>

      {manta ? (
        <>
          <path d="M326 90 C340 84 356 82 366 86 C356 90 344 92 330 96 Z" fill="#26304a" />
          <path d="M326 110 C340 116 356 118 366 114 C356 110 344 108 330 104 Z" fill="#26304a" />
          <circle cx="330" cy="86" r="2.4" fill="#05070c" />
          <circle cx="330" cy="114" r="2.4" fill="#05070c" />
        </>
      ) : (
        <>
          <path d="M322 90 C344 88 360 94 364 100 C360 106 344 112 322 110 Z" fill="#2a2f40" />
          <circle cx="322" cy="88" r="2.4" fill="#05070c" />
          <circle cx="322" cy="112" r="2.4" fill="#05070c" />
        </>
      )}
    </svg>
  )
}
