const SCHOOLS = [
  { top: '22%', size: 1, duration: 46, delay: -8, count: 9, reverse: false, opacity: 0.55 },
  { top: '58%', size: 0.7, duration: 60, delay: -30, count: 12, reverse: true, opacity: 0.35 },
  { top: '38%', size: 0.5, duration: 72, delay: -50, count: 14, reverse: false, opacity: 0.25 },
]

function Fish({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 6 C6 0 16 0 24 6 C16 12 6 12 0 6 Z" fill="currentColor" />
      <path d="M2 6 L-6 0 L-4 6 L-6 12 Z" fill="currentColor" />
    </g>
  )
}

export default function FishSchool() {
  return (
    <div className="fish-layer" aria-hidden="true">
      {SCHOOLS.map((school, i) => (
        <div
          key={i}
          className={`fish-school ${school.reverse ? 'reverse' : ''}`}
          style={{
            top: school.top,
            animationDuration: `${school.duration}s`,
            animationDelay: `${school.delay}s`,
            opacity: school.opacity,
          }}
        >
          <svg viewBox="-10 -10 220 110" style={{ width: 220 * school.size * 1.4 }}>
            {Array.from({ length: school.count }).map((_, j) => (
              <g key={j} className="fish-bob" style={{ animationDelay: `${-j * 0.37}s` }}>
                <Fish x={(j * 47) % 180} y={(j * 29) % 80} s={0.7 + ((j * 13) % 5) * 0.08} />
              </g>
            ))}
          </svg>
        </div>
      ))}
    </div>
  )
}
