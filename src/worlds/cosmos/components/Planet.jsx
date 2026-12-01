import { useId } from 'react'
import { ART } from './planetArt'
import { STAR_ART } from '../data/stars'

const R = 60

function Feature({ f }) {
  if (f[0] === 'crater') {
    const [, x, y, r] = f
    return (
      <g>
        <circle cx={x} cy={y} r={r} fill="#000" fillOpacity=".18" />
        <circle cx={x - r * 0.2} cy={y - r * 0.2} r={r * 0.75} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1" />
      </g>
    )
  }
  const [, x, y, rx, ry, color, opacity] = f
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={color} opacity={opacity} />
}

// Duas cópias lado a lado deslizando para a esquerda: quando a primeira sai, a segunda está no lugar dela.
function Spinning({ features, seconds, spin }) {
  return (
    <g className={spin ? 'cz-planet-spin' : undefined} style={{ animationDuration: `${seconds}s` }}>
      {[0, 2 * R].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          {features.map((f, i) => (
            <Feature key={i} f={f} />
          ))}
        </g>
      ))}
    </g>
  )
}

function Rings({ rings, half }) {
  // Metade de trás passa por cima do planeta (arco de cima); a da frente, por baixo.
  const sweep = half === 'back' ? 1 : 0
  return (
    <g transform={`rotate(${rings.tilt})`}>
      {rings.list.map(([rx, width, color, opacity], i) => (
        <path
          key={i}
          d={`M${-rx} 0 A${rx} ${rx * rings.ry} 0 0 ${sweep} ${rx} 0`}
          fill="none"
          stroke={color}
          strokeOpacity={opacity * (half === 'back' ? 0.75 : 1)}
          strokeWidth={width}
        />
      ))}
    </g>
  )
}

/**
 * Astro desenhado e girando. Sem `size`, ocupa a largura do contêiner.
 * `spinSeconds` troca a duração de uma volta; `ringTilt` troca a inclinação dos anéis (0 = no plano do equador).
 */
export default function Planet({ id, size, spin = true, spinSeconds, ringTilt, className = '' }) {
  const base = ART[id] || STAR_ART[id]
  const art = ringTilt == null || !base.rings ? base : { ...base, rings: { ...base.rings, tilt: ringTilt } }
  const uid = useId().replace(/:/g, '')
  const shade = `cz-shade-${uid}`
  const clip = `cz-clip-${uid}`
  const glow = `cz-glow-${uid}`
  const sizing = size ? { width: size, height: size } : { width: '100%', height: 'auto' }

  return (
    <svg viewBox="-100 -100 200 200" style={sizing} className={`cz-planet ${className}`} aria-hidden="true">
      <defs>
        {art.star ? (
          <radialGradient id={shade} cx="45%" cy="42%" r="62%">
            <stop offset="0%" stopColor={art.shade?.[0] || '#fff8dc'} stopOpacity=".85" />
            <stop offset="55%" stopColor={art.shade?.[1] || '#ffd06a'} stopOpacity="0" />
            <stop offset="100%" stopColor={art.shade?.[2] || '#c2410c'} stopOpacity=".7" />
          </radialGradient>
        ) : (
          <radialGradient id={shade} cx="32%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#fff" stopOpacity=".28" />
            <stop offset="42%" stopColor="#fff" stopOpacity="0" />
            <stop offset="78%" stopColor="#000" stopOpacity=".45" />
            <stop offset="100%" stopColor="#000" stopOpacity=".8" />
          </radialGradient>
        )}
        <radialGradient id={glow}>
          <stop offset="50%" stopColor={art.glow || art.base} stopOpacity={art.star ? 0.55 : 0.3} />
          <stop offset="100%" stopColor={art.glow || art.base} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <circle r={R} />
        </clipPath>
      </defs>

      {art.glow && <circle r={art.star ? R * 1.6 : R * 1.3} fill={`url(#${glow})`} className={art.star ? 'cz-corona' : undefined} />}
      {art.star && (
        <g className="cz-flares" stroke={art.glow} strokeOpacity=".35" strokeWidth="1.4" fill="none">
          {[0, 50, 110, 170, 230, 300].map((a) => (
            <path key={a} d={`M0 ${-R - 2} q8 -14 0 -24`} transform={`rotate(${a})`} />
          ))}
        </g>
      )}
      <g transform={art.squash ? `scale(1 ${art.squash})` : undefined}>
      {art.rings && <Rings rings={art.rings} half="back" />}

      <g clipPath={`url(#${clip})`}>
        <circle r={R} fill={art.base} />
        {art.bands?.map(([y, h, color, opacity], i) => (
          <rect key={i} x={-R} y={y} width={2 * R} height={h} fill={color} opacity={opacity} />
        ))}
        {art.features && <Spinning features={art.features} seconds={spinSeconds ?? art.spin} spin={spin} />}
        {art.clouds && (
          <Spinning features={art.clouds.features} seconds={spinSeconds ? spinSeconds * 0.7 : art.clouds.spin} spin={spin} />
        )}
        {art.caps && (
          <>
            <ellipse cy={-R + 3} rx={24} ry={9} fill={art.caps} opacity=".9" />
            <ellipse cy={R - 2} rx={18} ry={6} fill={art.caps} opacity=".8" />
          </>
        )}
        <circle r={R} fill={`url(#${shade})`} />
      </g>

      {art.rings && <Rings rings={art.rings} half="front" />}
      </g>
    </svg>
  )
}
