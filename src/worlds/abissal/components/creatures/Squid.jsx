import { useId } from 'react'
import { Arm } from './Octopus'

const MANTLE = 'M196 100 C196 82 260 76 330 80 C356 82 376 92 394 100 C376 108 356 118 330 120 C260 124 196 118 196 100 Z'

function armPoints(i, long) {
  const spread = i - 3.5
  const len = long ? 210 : 120 + (i % 3) * 14
  return Array.from({ length: 19 }, (_, s) => {
    const t = s / 18
    return [190 - t * len, 100 + spread * 2 + spread * t * 7 + Math.sin(t * Math.PI * 2 + i) * 8 * t]
  })
}

export default function Squid({ className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`creature creature-squid ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-mantle`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0745a" />
          <stop offset="0.55" stopColor="#a8402e" />
          <stop offset="1" stopColor="#6a2219" />
        </linearGradient>
      </defs>

      {[2, 5].map((i) => {
        const pts = armPoints(i, true)
        const [ex, ey] = pts[pts.length - 1]
        return (
          <g key={`t${i}`}>
            <Arm points={pts} color="#8a3324" width={5} delay={-i * 0.4} />
            <ellipse cx={ex + 6} cy={ey} rx="10" ry="4" fill="#a8402e" />
          </g>
        )
      })}
      {Array.from({ length: 8 }, (_, i) => (
        <Arm key={i} points={armPoints(i, false)} color={i % 2 ? '#7a2a1e' : '#b24a36'} width={10} sucker={i === 4 ? '#ffd0c2' : null} delay={-i * 0.3} />
      ))}

      <g className="c-fin">
        <path d="M352 86 C366 66 384 58 398 58 C396 74 390 88 384 96 Z" fill="#c25a44" />
        <path d="M352 114 C366 134 384 142 398 142 C396 126 390 112 384 104 Z" fill="#8a3324" />
      </g>
      <path d={MANTLE} fill={`url(#${id}-mantle)`} />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={210 + ((i * 41) % 170)} cy={86 + ((i * 13) % 28)} r="2" fill="#5a1a12" fillOpacity="0.4" />
      ))}
      <ellipse cx="290" cy="86" rx="80" ry="5" fill="#fff" fillOpacity="0.15" />

      <path d="M200 92 C188 92 180 96 178 100 C180 104 188 108 200 108 Z" fill="#b24a36" />
      <circle cx="190" cy="100" r="12" fill="#f2e6d8" />
      <circle cx="191" cy="100" r="8" fill="#141018" />
      <circle cx="194" cy="97" r="2.4" fill="#fff" />
    </svg>
  )
}
