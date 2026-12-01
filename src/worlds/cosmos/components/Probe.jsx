import { useId, useMemo } from 'react'

// Desenhos da Viagem que não são astros do Sistema Solar. Todos em volta de (0, 0), num quadro de -100 a 100.

// Gerador determinístico: o mesmo desenho a cada visita (e no servidor de desenvolvimento, a cada recarga).
function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function Atmosfera() {
  return (
    <g>
      <defs>
        <radialGradient id="cz-atm" cx="50%" cy="100%" r="100%">
          <stop offset="78%" stopColor="#1f5fae" />
          <stop offset="84%" stopColor="#6fb8ff" />
          <stop offset="90%" stopColor="#bfe3ff" stopOpacity=".5" />
          <stop offset="100%" stopColor="#bfe3ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cy="230" r="250" fill="url(#cz-atm)" />
      <path d="M-100 20 Q0 -14 100 20" stroke="#bfe3ff" strokeOpacity=".7" strokeWidth="1.2" fill="none" strokeDasharray="3 5" />
      <text y="-4" textAnchor="middle" className="cz-probe-label">100 km</text>
      <g className="cz-float">
        <path d="M-6 -60 l6 -18 l6 18 z" fill="#ede4ff" />
        <rect x="-6" y="-60" width="12" height="26" rx="2" fill="#ede4ff" />
        <path d="M-6 -40 l-7 10 h7 z M6 -40 l7 10 h-7 z" fill="#b28cff" />
        <path d="M-4 -34 q4 22 8 0" fill="#ffb43c" className="cz-flame" />
      </g>
    </g>
  )
}

function Iss() {
  const panel = (x) => (
    <g transform={`translate(${x} 0)`}>
      {[-36, -12, 12, 36].map((y) => (
        <rect key={y} x="-9" y={y - 11} width="18" height="22" fill="#3b4a8f" stroke="#8da2ff" strokeWidth=".8" />
      ))}
    </g>
  )
  return (
    <g className="cz-drift">
      <rect x="-70" y="-3" width="140" height="6" fill="#cfd6e6" />
      {panel(-62)}
      {panel(-40)}
      {panel(40)}
      {panel(62)}
      <rect x="-14" y="-10" width="28" height="20" rx="4" fill="#e8ecf5" />
      <rect x="-6" y="10" width="12" height="18" rx="3" fill="#d4dae8" />
      <rect x="-22" y="-6" width="8" height="12" fill="#c3cadb" />
      <circle cx="0" cy="0" r="3" fill="#ffb43c" className="cz-blink" />
    </g>
  )
}

function Hubble() {
  return (
    <g className="cz-drift">
      <g transform="rotate(-18)">
      <rect x="-50" y="-16" width="80" height="32" rx="4" fill="#d9dde6" />
      <rect x="-50" y="-16" width="14" height="32" fill="#aab1c2" />
      <ellipse cx="30" cy="0" rx="6" ry="16" fill="#3a3f52" />
      <rect x="-30" y="-58" width="20" height="36" fill="#3b4a8f" stroke="#8da2ff" strokeWidth=".8" />
      <rect x="-30" y="22" width="20" height="36" fill="#3b4a8f" stroke="#8da2ff" strokeWidth=".8" />
      <line x1="-20" y1="-22" x2="-20" y2="-16" stroke="#cfd6e6" strokeWidth="2" />
      <line x1="-20" y1="16" x2="-20" y2="22" stroke="#cfd6e6" strokeWidth="2" />
      </g>
    </g>
  )
}

function Satelite() {
  return (
    <g>
      <circle r="62" fill="none" stroke="#b28cff" strokeOpacity=".25" strokeDasharray="2 6" />
      <circle r="18" fill="#1f5fae" />
      <g className="cz-orbit-slow">
        {/* Círculo invisível: centraliza a caixa do grupo em (0, 0) para o giro acontecer em volta da Terra. */}
        <circle r="62" fill="none" />
        <g transform="translate(62 0)">
          <rect x="-7" y="-7" width="14" height="14" fill="#e8ecf5" />
          <rect x="-30" y="-4" width="20" height="8" fill="#3b4a8f" />
          <rect x="10" y="-4" width="20" height="8" fill="#3b4a8f" />
          <path d="M0 -7 q-8 -10 0 -16" stroke="#e8ecf5" strokeWidth="2" fill="none" />
        </g>
      </g>
    </g>
  )
}

function Webb() {
  const hex = (x, y) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6
      return `${x + 11 * Math.cos(a)},${y + 11 * Math.sin(a)}`
    }).join(' ')
    return <polygon key={`${x},${y}`} points={pts} fill="#e9b949" stroke="#fff1c4" strokeWidth=".8" />
  }
  const cells = [
    [0, 0], [0, -19], [0, 19], [16.5, -9.5], [16.5, 9.5], [-16.5, -9.5], [-16.5, 9.5],
    [16.5, -28.5], [-16.5, -28.5], [16.5, 28.5], [-16.5, 28.5], [33, 0], [-33, 0],
    [33, -19], [33, 19], [-33, -19], [-33, 19],
  ]
  return (
    <g className="cz-drift">
      <path d="M-80 45 L80 45 L60 70 L-60 70 Z" fill="#c9a7e8" opacity=".5" />
      <path d="M-74 52 L74 52" stroke="#ede4ff" strokeOpacity=".5" />
      <g transform="translate(0 -12)" className="cz-shimmer">
        {cells.filter(([x, y]) => !(x === 0 && y === 0)).map(([x, y]) => hex(x, y))}
      </g>
      <line x1="0" y1="-12" x2="0" y2="-62" stroke="#cfd6e6" strokeWidth="1.5" />
      <circle cy="-64" r="4" fill="#cfd6e6" />
    </g>
  )
}

function Voyager() {
  return (
    <g className="cz-drift">
      <g transform="rotate(-10)">
      <line x1="-90" y1="10" x2="-20" y2="10" stroke="#cfd6e6" strokeWidth="1.5" />
      <line x1="10" y1="4" x2="80" y2="-30" stroke="#cfd6e6" strokeWidth="1.2" />
      <ellipse cx="0" cy="-18" rx="38" ry="12" fill="#e8ecf5" />
      <ellipse cx="0" cy="-20" rx="30" ry="8" fill="#c3cadb" />
      <line x1="0" y1="-20" x2="0" y2="-40" stroke="#cfd6e6" strokeWidth="1.5" />
      <rect x="-14" y="-6" width="28" height="18" fill="#a8b0c2" />
      <circle cx="18" cy="4" r="8" fill="#e9b949" stroke="#fff1c4" />
      <circle cx="18" cy="4" r="2" fill="#7a5a12" />
      <text x="40" y="34" className="cz-probe-label">disco de ouro</text>
      </g>
    </g>
  )
}

function Oort() {
  const dots = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 140 }, () => {
      const a = r() * Math.PI * 2
      const d = 48 + r() * 46
      return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, s: 0.6 + r() * 1.4, o: 0.3 + r() * 0.6 }
    })
  }, [])
  return (
    <g>
      <g className="cz-orbit-slower">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.s} fill="#cfe6ff" opacity={d.o} />
        ))}
      </g>
      <circle r="3" fill="#ffd06a" />
      <circle r="10" fill="#ffd06a" opacity=".15" />
    </g>
  )
}

function Estrela({ color = '#fff', size = 1 }) {
  const id = useId().replace(/:/g, '')
  const r = 18 + size * 30
  return (
    <g>
      <defs>
        <radialGradient id={`cz-star-${id}`}>
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor={color} />
          <stop offset="70%" stopColor={color} stopOpacity=".25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={r * 1.9} fill={`url(#cz-star-${id})`} className="cz-corona" />
      <g className="cz-spikes" stroke={color} strokeOpacity=".55">
        <line x1={-r * 2.6} x2={r * 2.6} strokeWidth="1.2" />
        <line y1={-r * 2.6} y2={r * 2.6} strokeWidth="1.2" />
      </g>
      <circle r={r * 0.55} fill="#fff" />
    </g>
  )
}

function Nebulosa() {
  const id = useId().replace(/:/g, '')
  return (
    <g>
      <defs>
        <filter id={`cz-neb-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <g filter={`url(#cz-neb-${id})`} className="cz-breathe">
        <ellipse cx="-20" cy="-10" rx="55" ry="38" fill="#ff5fa2" opacity=".55" />
        <ellipse cx="25" cy="15" rx="50" ry="34" fill="#4fd1c5" opacity=".45" />
        <ellipse cx="5" cy="-25" rx="34" ry="24" fill="#b28cff" opacity=".6" />
        <ellipse cx="-30" cy="30" rx="30" ry="18" fill="#ffb43c" opacity=".35" />
      </g>
      {[[-10, -6], [6, 2], [0, 10], [14, -12]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i ? 1.6 : 2.4} fill="#fff" className="cz-twinkle" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
    </g>
  )
}

function BuracoNegro() {
  const id = useId().replace(/:/g, '')
  return (
    <g>
      <defs>
        <linearGradient id={`cz-disk-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#ff7a1a" />
          <stop offset=".5" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
      </defs>
      <circle r="80" fill="#ffb43c" opacity=".08" />
      <path d="M-82 0 A82 18 0 0 1 82 0" stroke={`url(#cz-disk-${id})`} strokeWidth="10" fill="none" opacity=".7" />
      <ellipse rx="40" ry="38" fill="none" stroke="#ffe08a" strokeWidth="5" opacity=".85" className="cz-corona" />
      <circle r="32" fill="#020104" />
      <path d="M-82 0 A82 18 0 0 0 82 0" stroke={`url(#cz-disk-${id})`} strokeWidth="12" fill="none" />
    </g>
  )
}

function Galaxia({ shape = 'espiral' }) {
  const stars = useMemo(() => {
    const r = rng(shape === 'espiral' ? 3 : 11)
    if (shape === 'irregular') {
      return Array.from({ length: 260 }, () => {
        const a = r() * Math.PI * 2
        const d = Math.pow(r(), 0.7) * 70
        return { x: Math.cos(a) * d * 1.2 - 10, y: Math.sin(a) * d * 0.6 + (r() - 0.5) * 20, s: 0.5 + r() * 1.3, c: r() < 0.15 ? '#ff9fd0' : '#e8eeff' }
      })
    }
    // Dois braços em espiral logarítmica, com espalhamento.
    return Array.from({ length: 420 }, (_, i) => {
      const arm = i % 2
      const t = r() * 3.4
      const a = t * 1.9 + arm * Math.PI + (r() - 0.5) * 0.5
      const d = 8 + t * 24 + (r() - 0.5) * 8
      return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 0.5 + r() * 1.2, c: t < 0.6 ? '#ffe8b0' : r() < 0.2 ? '#b8c8ff' : '#e8eeff' }
    })
  }, [shape])
  return (
    <g transform={shape === 'espiral' ? 'rotate(-30) scale(1 0.42)' : undefined}>
      <g className={shape === 'espiral' ? 'cz-galaxy-spin' : 'cz-breathe'}>
        <circle r={shape === 'espiral' ? 26 : 30} fill="#ffe8b0" opacity=".18" />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} fill={s.c} opacity=".85" />
        ))}
        <circle r="7" fill="#fff6dc" opacity=".9" />
      </g>
    </g>
  )
}

const PROBES = {
  atmosfera: Atmosfera,
  iss: Iss,
  hubble: Hubble,
  satelite: Satelite,
  webb: Webb,
  voyager: Voyager,
  oort: Oort,
  estrela: Estrela,
  nebulosa: Nebulosa,
  'buraco-negro': BuracoNegro,
  galaxia: Galaxia,
}

export default function Probe({ probe, ...props }) {
  const Art = PROBES[probe]
  return (
    <svg viewBox="-100 -100 200 200" className="cz-probe" aria-hidden="true">
      <Art {...props} />
    </svg>
  )
}
