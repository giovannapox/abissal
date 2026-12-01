// Janelinhas animadas de cada capítulo no mapa. Desenhadas em volta de (0, 0), dentro de um círculo de raio `r`.

function AbissalPreview({ r }) {
  return (
    <g>
      <circle r={r} fill="url(#pv-abissal)" />
      <g className="pv-rays" fill="#bfefff">
        <polygon points={`${-r * 0.5},${-r} ${-r * 0.25},${-r} ${r * 0.1},${r} ${-r * 0.45},${r}`} />
        <polygon points={`${r * 0.1},${-r} ${r * 0.28},${-r} ${r * 0.7},${r} ${r * 0.3},${r}`} />
      </g>
      <g className="pv-jelly">
        <path d={`M-9 ${-r * 0.42} a9 8 0 0 1 18 0 z`} fill="#9fe6ff" opacity=".75" />
        <path d={`M-6 ${-r * 0.42} q-2 8 1 15 M0 ${-r * 0.42} q2 9 -1 17 M6 ${-r * 0.42} q-2 8 1 14`} stroke="#9fe6ff" strokeOpacity=".5" fill="none" strokeWidth="1.2" />
      </g>
      <g className="pv-swim">
        <path d="M-14 0 C-6 -8 8 -8 14 0 C8 8 -6 8 -14 0 Z M14 0 L22 -7 L22 7 Z" fill="#5fd4ff" opacity=".9" transform={`translate(0 ${r * 0.18})`} />
      </g>
      <g className="pv-swim pv-swim-slow">
        <path d="M-6 0 C-2 -4 4 -4 6 0 C4 4 -2 4 -6 0 Z M6 0 L10 -3 L10 3 Z" fill="#bfefff" opacity=".55" transform={`translate(0 ${-r * 0.05})`} />
      </g>
      {[-0.4, -0.1, 0.25, 0.5].map((x, i) => (
        <circle key={i} className="pv-bubble" cx={x * r} cy={r * 0.7} r={1.6 + (i % 2)} style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
      <path d={`M${-r} ${r * 0.62} Q${-r * 0.4} ${r * 0.45} 0 ${r * 0.6} T${r} ${r * 0.55} V${r} H${-r} Z`} fill="#031021" opacity=".85" />
    </g>
  )
}

function CosmosPreview({ r }) {
  return (
    <g>
      <circle r={r} fill="url(#pv-cosmos)" />
      {[
        [-0.6, -0.4], [0.5, -0.6], [0.7, 0.3], [-0.3, 0.6], [0.1, -0.75], [-0.75, 0.15], [0.35, 0.7],
      ].map(([x, y], i) => (
        <circle key={i} className="pv-twinkle" cx={x * r} cy={y * r} r={i % 3 ? 0.9 : 1.4} fill="#ede4cf" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      <g className="pv-orbit">
        <circle r={r * 0.62} fill="none" stroke="none" />
        <circle cx={r * 0.62} r="3.4" fill="#ede4cf" />
      </g>
      {/* Anel inteiro atrás, planeta, e a metade de baixo do anel de novo na frente. */}
      <ellipse rx={r * 0.52} ry={r * 0.12} fill="none" stroke="#d9c7ff" strokeOpacity=".45" strokeWidth="2" transform="rotate(-18)" />
      <circle r={r * 0.3} fill="url(#pv-planet)" />
      <path d={`M${-r * 0.52} 0 A${r * 0.52} ${r * 0.12} 0 0 0 ${r * 0.52} 0`} fill="none" stroke="#d9c7ff" strokeOpacity=".85" strokeWidth="2" transform="rotate(-18)" />
    </g>
  )
}

function FogPreview({ r }) {
  return (
    <g>
      <circle r={r} fill="#1a1d29" />
      <g className="pv-fog" filter="url(#pv-blur)">
        <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.5} fill="#ede4cf" opacity=".14" />
        <circle cx={r * 0.35} cy={r * 0.25} r={r * 0.45} fill="#e0a248" opacity=".12" />
        <circle cx={r * 0.1} cy={-r * 0.45} r={r * 0.3} fill="#ede4cf" opacity=".1" />
      </g>
      <text className="pv-question" y="14">?</text>
    </g>
  )
}

const PREVIEWS = { abissal: AbissalPreview, cosmos: CosmosPreview }

export function Preview({ chapter, r }) {
  const Art = chapter.fog ? FogPreview : PREVIEWS[chapter.id] || FogPreview
  return <Art r={r} />
}

/** Gradientes e filtros usados pelas prévias; vão uma vez só no <defs> do mapa. */
export function PreviewDefs() {
  return (
    <>
      <radialGradient id="pv-abissal" cx="50%" cy="15%" r="90%">
        <stop offset="0%" stopColor="#1d6fa8" />
        <stop offset="55%" stopColor="#0a2f55" />
        <stop offset="100%" stopColor="#031021" />
      </radialGradient>
      <radialGradient id="pv-cosmos" cx="35%" cy="30%" r="85%">
        <stop offset="0%" stopColor="#3b2370" />
        <stop offset="60%" stopColor="#170f33" />
        <stop offset="100%" stopColor="#0c0a1a" />
      </radialGradient>
      <radialGradient id="pv-planet" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#f0d9ff" />
        <stop offset="50%" stopColor="#b28cff" />
        <stop offset="100%" stopColor="#4b2f8f" />
      </radialGradient>
      <filter id="pv-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </>
  )
}
