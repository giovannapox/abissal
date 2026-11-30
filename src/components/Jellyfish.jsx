import { useId } from 'react'

export default function Jellyfish({ className = '', hue = '#9fd8ff', style }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className={`jelly ${className}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 100 180" fill="none">
        <defs>
          <radialGradient id={`${id}-bell`} cx="0.5" cy="0.3" r="0.7">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="0.45" stopColor={hue} stopOpacity="0.55" />
            <stop offset="1" stopColor={hue} stopOpacity="0.08" />
          </radialGradient>
        </defs>
        <g className="jelly-tentacles">
          {[30, 40, 50, 60, 70].map((x, i) => (
            <path
              key={x}
              className="jelly-tentacle"
              style={{ animationDelay: `${-i * 0.4}s` }}
              d={`M${x} 48 C${x - 8} 80 ${x + 8} 110 ${x - 4} ${150 + (i % 2) * 20}`}
              stroke={hue}
              strokeOpacity="0.45"
              strokeWidth={i === 2 ? 2.2 : 1.2}
              strokeLinecap="round"
            />
          ))}
        </g>
        <path
          className="jelly-bell"
          d="M10 50 C10 20 30 6 50 6 C70 6 90 20 90 50 C80 46 72 52 64 48 C58 54 42 54 36 48 C28 52 20 46 10 50 Z"
          fill={`url(#${id}-bell)`}
        />
      </svg>
    </div>
  )
}
