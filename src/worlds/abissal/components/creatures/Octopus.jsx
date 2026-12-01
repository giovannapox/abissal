import { useId } from 'react'

const MANTLE = 'M240 92 C238 66 262 46 300 44 C350 42 392 62 392 90 C392 116 356 128 310 124 C276 122 244 114 240 92 Z'

const VARIANTS = {
  comum: { colors: ['#e2845f', '#b5523a', '#7a2f22'], arm: '#a84a34', sucker: '#ffd3c0' },
  aneis: { colors: ['#e6c27a', '#b8914a', '#7d6230'], arm: '#b08a46', sucker: '#fbe7b8', rings: true },
}

/** Pontos de um braço ondulado, saindo do manto (direita) para trás (esquerda). */
function armPoints(i) {
  const spread = i - 3.5
  const baseY = 100 + spread * 4
  const len = 190 + (i % 3) * 18
  return Array.from({ length: 19 }, (_, s) => {
    const t = s / 18
    return [262 - t * len, baseY + spread * t * 13 + Math.sin(t * Math.PI * 2.2 + i) * 14 * t]
  })
}

export function Arm({ points, color, width = 13, sucker, delay = 0 }) {
  return (
    <g className="c-arm" style={{ animationDelay: `${delay}s` }}>
      {points.slice(0, -1).map(([x, y], s) => {
        const [nx, ny] = points[s + 1]
        const w = width * (1 - s / points.length) + 1.5
        return <path key={s} d={`M${x} ${y} L${nx} ${ny}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
      })}
      {sucker &&
        points.slice(2, -3).map(([x, y], s) =>
          s % 2 ? null : <circle key={s} cx={x} cy={y + (width * (1 - s / points.length)) * 0.35} r={1.6 * (1 - s / points.length) + 0.5} fill={sucker} />,
        )}
    </g>
  )
}

export default function Octopus({ variant = 'comum', className = '' }) {
  const id = useId().replace(/:/g, '')
  const v = VARIANTS[variant] || VARIANTS.comum
  const arms = Array.from({ length: 8 }, (_, i) => armPoints(i))

  return (
    <svg className={`creature creature-octopus ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-mantle`} cx="0.6" cy="0.3" r="0.8">
          <stop offset="0" stopColor={v.colors[0]} />
          <stop offset="0.6" stopColor={v.colors[1]} />
          <stop offset="1" stopColor={v.colors[2]} />
        </radialGradient>
      </defs>

      {arms.map((pts, i) => (
        <Arm
          key={i}
          points={pts}
          color={i % 2 ? v.colors[2] : v.arm}
          sucker={i === 4 || i === 6 ? v.sucker : null}
          delay={-i * 0.35}
        />
      ))}
      {v.rings &&
        arms.flatMap((pts, i) =>
          pts.slice(3, 14).filter((_, s) => s % 3 === 0).map(([x, y], s) => (
            <circle key={`${i}-${s}`} cx={x} cy={y} r="2.2" stroke="#2f8cff" strokeWidth="1.3" fill="#1a1406" className="ring-glow" />
          )),
        )}

      <path d={MANTLE} fill={`url(#${id}-mantle)`} />
      {!v.rings &&
        [
          [300, 64, 5],
          [330, 72, 4],
          [352, 86, 6],
          [318, 98, 4],
          [282, 82, 3.5],
          [360, 106, 3],
        ].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={v.colors[2]} fillOpacity="0.35" />)}
      {v.rings &&
        [
          [300, 62],
          [330, 66],
          [356, 78],
          [372, 98],
          [340, 92],
          [310, 86],
          [282, 74],
          [350, 112],
          [318, 110],
          [286, 100],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" stroke="#2f8cff" strokeWidth="2" fill="#2a1e08" className="ring-glow" />
        ))}
      <ellipse cx="320" cy="62" rx="40" ry="9" fill="#ffffff" fillOpacity="0.15" />

      <circle cx="264" cy="78" r="11" fill={v.colors[1]} />
      <ellipse cx="264" cy="78" rx="6.5" ry="5.5" fill="#f3d27a" />
      <rect x="259" y="76.8" width="10" height="2.6" rx="1.3" fill="#120a06" />
      <path d="M250 104 C244 106 240 110 240 114" stroke={v.colors[2]} strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
