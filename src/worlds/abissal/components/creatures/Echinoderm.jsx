import { useId } from 'react'

// Equinodermos: estrela (vista de cima), ouriço sobre a rocha e pepino rastejando para a direita.

const polar = (r, deg, cx = 200, cy = 100) => {
  const a = (deg * Math.PI) / 180
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
}

const ARMS = [0, 1, 2, 3, 4].map((k) => -90 + k * 72)

const STAR_PATH =
  ARMS.map((a, k) => {
    const [tx, ty] = polar(80, a)
    const [ix, iy] = polar(36, a + 36)
    return `${k ? 'L' : 'M'}${tx.toFixed(1)} ${ty.toFixed(1)} L${ix.toFixed(1)} ${iy.toFixed(1)}`
  }).join(' ') + ' Z'

function Star({ id }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-body`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#ff8a4a" />
          <stop offset="1" stopColor="#c8401e" />
        </radialGradient>
      </defs>
      <g className="c-body">
        <path d={STAR_PATH} fill={`url(#${id}-body)`} stroke={`url(#${id}-body)`} strokeWidth="22" strokeLinejoin="round" />
        {ARMS.map((a) => (
          <g key={a}>
            <path d={`M${polar(14, a).join(' ')} L${polar(84, a).join(' ')}`} stroke="#a8321a" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
            {[30, 50, 68, 84].map((r, i) => {
              const [x, y] = polar(r, a)
              return <circle key={r} cx={x} cy={y} r={6 - i} fill="#ffd2a0" />
            })}
            {[22, 40, 58].map((r) => (
              <g key={r}>
                <circle cx={polar(r, a - 14 + r / 6)[0]} cy={polar(r, a - 14 + r / 6)[1]} r="2.6" fill="#ffd2a0" fillOpacity="0.8" />
                <circle cx={polar(r, a + 14 - r / 6)[0]} cy={polar(r, a + 14 - r / 6)[1]} r="2.6" fill="#ffd2a0" fillOpacity="0.8" />
              </g>
            ))}
          </g>
        ))}
        <circle cx="200" cy="100" r="10" fill="#e05a2c" />
        <circle cx="200" cy="100" r="5" fill="#ffd2a0" />
        <circle cx={polar(20, -54)[0]} cy={polar(20, -54)[1]} r="4" fill="#fff0c8" />
      </g>
    </>
  )
}

function Urchin({ id }) {
  const spines = Array.from({ length: 27 }, (_, i) => -178 + i * (176 / 26))
  return (
    <>
      <defs>
        <radialGradient id={`${id}-test`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#5a2a44" />
          <stop offset="1" stopColor="#1e0c18" />
        </radialGradient>
      </defs>
      <path d="M40 168 C90 152 140 156 200 158 C270 160 320 150 370 164 L370 200 L40 200 Z" fill="#2a3440" />
      <g className="c-spines">
        {spines.map((a, i) => {
          const len = 58 + ((i * 7) % 3) * 8
          const [bx, by] = [200 + Math.cos((a * Math.PI) / 180) * 52, 128 + Math.sin((a * Math.PI) / 180) * 38]
          const [tx, ty] = [bx + Math.cos((a * Math.PI) / 180) * len, by + Math.sin((a * Math.PI) / 180) * len]
          const nx = -Math.sin((a * Math.PI) / 180) * 3.4
          const ny = Math.cos((a * Math.PI) / 180) * 3.4
          return (
            <path
              key={a}
              d={`M${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} Z`}
              fill={i % 2 ? '#7a3a62' : '#a8588a'}
            />
          )
        })}
      </g>
      {[150, 170, 230, 250].map((x) => (
        <path key={x} d={`M${x} 150 q${x < 200 ? -6 : 6} 4 ${x < 200 ? -8 : 8} 9`} stroke="#c98aa8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      ))}
      <ellipse cx="200" cy="128" rx="56" ry="32" fill={`url(#${id}-test)`} />
      {[-150, -120, -90, -60, -30].map((a) => (
        <path key={a} d={`M200 128 L${polar(54, a, 200, 128)[0].toFixed(1)} ${(128 + Math.sin((a * Math.PI) / 180) * 30).toFixed(1)}`} stroke="#7a3a5a" strokeOpacity="0.5" strokeWidth="2" />
      ))}
      <ellipse cx="186" cy="110" rx="22" ry="7" fill="#ffffff" fillOpacity="0.12" />
    </>
  )
}

const CUKE_BODY = 'M60 122 C60 84 120 72 200 72 C278 72 330 84 340 108 C346 128 322 142 280 146 C200 150 112 152 70 142 C62 138 60 130 60 122 Z'

function Cucumber({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a5a48" />
          <stop offset="0.7" stopColor="#a8846a" />
          <stop offset="1" stopColor="#d4b89a" />
        </linearGradient>
      </defs>
      <path d="M20 160 H380" stroke="#3a4a5a" strokeWidth="2" />
      <g className="c-body">
        {[90, 120, 150, 180, 210, 240, 270, 300].map((x) => (
          <path key={x} d={`M${x} 146 l-2 12`} stroke="#d4b89a" strokeWidth="5" strokeLinecap="round" />
        ))}
        <path d={CUKE_BODY} fill={`url(#${id}-body)`} />
        {[[100, 86], [130, 78], [162, 76], [196, 74], [230, 76], [262, 80], [292, 88], [118, 100], [176, 92], [240, 94], [300, 104], [146, 110], [210, 108], [270, 112]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="5" fill="#5a3e30" />
            <circle cx={x} cy={y - 1.5} r="2" fill="#e8cfb4" />
          </g>
        ))}
        <ellipse cx="200" cy="84" rx="110" ry="6" fill="#ffffff" fillOpacity="0.14" />
        {[-50, -25, 0, 25, 50].map((a) => {
          const [x, y] = polar(22, a, 338, 112)
          return (
            <g key={a}>
              <path d={`M340 112 L${x.toFixed(1)} ${y.toFixed(1)}`} stroke="#e8d0b0" strokeWidth="3" strokeLinecap="round" />
              <circle cx={x} cy={y} r="3.4" fill="#f3e2c8" />
            </g>
          )
        })}
      </g>
    </>
  )
}

const KINDS = { estrela: Star, ourico: Urchin, pepino: Cucumber }

export default function Echinoderm({ variant = 'estrela', className = '' }) {
  const id = useId().replace(/:/g, '')
  const C = KINDS[variant]
  return (
    <svg className={`creature creature-echino echino-${variant} ${className}`} viewBox="0 0 400 200" fill="none" aria-hidden="true">
      {C && <C id={id} />}
    </svg>
  )
}
