// Criaturas das profundezas (zona da meia-noite, abismo e fossas), em escala menor.

const glow = (cx, cy, r, color = '#9fffe0') => (
  <g className="deep-glow">
    <circle cx={cx} cy={cy} r={r * 3} fill={color} opacity="0.15" />
    <circle cx={cx} cy={cy} r={r} fill={color} />
  </g>
)

function Angler() {
  return (
    <>
      <path d="M44 60 L16 44 L22 60 L16 76 Z" fill="#241b1e" />
      <path d="M40 60 C40 30 80 18 120 24 C150 28 168 46 170 62 C168 80 150 96 118 98 C80 102 40 90 40 60 Z" fill="#2a1f22" />
      <path d="M148 56 L180 64 L150 84 Z" fill="#4a1018" />
      {[154, 160, 166, 172].map((x) => (
        <path key={x} d={`M${x} ${58 + (x - 148) * 0.25} l2 7 l2 -7`} fill="#f3efe6" />
      ))}
      {[156, 163, 170].map((x) => (
        <path key={x} d={`M${x} ${82 - (x - 150) * 0.6} l2 -7 l2 7`} fill="#f3efe6" />
      ))}
      <path d="M118 26 C124 6 150 0 160 12" stroke="#3a2c30" strokeWidth="2.2" fill="none" />
      {glow(161, 14, 4.5)}
      <circle cx="136" cy="46" r="3" fill="#0a0708" />
      <circle cx="137" cy="45" r="0.9" fill="#9fffe0" />
    </>
  )
}

function Vampire() {
  return (
    <>
      <path d="M112 48 C84 26 44 34 18 58 C42 84 84 92 112 72 Z" fill="#5a0f1e" />
      {[40, 58, 76, 94].map((x, i) => (
        <path key={x} d={`M112 60 L${x} ${40 + i * 3}`} stroke="#3a0812" strokeWidth="1.4" />
      ))}
      {[24, 34, 44].map((x, i) => (
        <path key={x} d={`M${x} ${56 + i * 2} l-4 -6 M${x + 4} ${64 + i * 2} l-4 6`} stroke="#d97a8a" strokeWidth="1" />
      ))}
      <ellipse cx="142" cy="58" rx="36" ry="24" fill="#7a1628" />
      <ellipse className="deep-fin" cx="164" cy="38" rx="10" ry="5" transform="rotate(-30 164 38)" fill="#8f1f33" />
      <ellipse className="deep-fin" cx="160" cy="80" rx="10" ry="5" transform="rotate(30 160 80)" fill="#6a1222" />
      <circle cx="150" cy="56" r="8" fill="#0b1a2a" />
      <circle cx="150" cy="56" r="5" fill="#4fb8ff" className="deep-glow" />
      <circle cx="151" cy="55" r="2" fill="#03070c" />
      {glow(176, 60, 2.4, '#7fd8ff')}
    </>
  )
}

function Dumbo() {
  return (
    <>
      <ellipse className="deep-fin" cx="98" cy="32" rx="18" ry="9" transform="rotate(-25 98 32)" fill="#e88f98" />
      <ellipse className="deep-fin" cx="152" cy="36" rx="18" ry="9" transform="rotate(25 152 36)" fill="#e88f98" />
      <path d="M74 70 C74 40 100 22 128 26 C158 30 172 54 166 78 C160 94 132 102 104 98 C86 96 74 86 74 70 Z" fill="#f3a9b0" />
      <path d="M80 90 C86 112 112 116 122 106 C130 116 150 114 162 92 C150 100 130 102 122 98 C112 102 94 100 80 90 Z" fill="#f7c0c5" />
      <ellipse cx="128" cy="44" rx="30" ry="9" fill="#ffffff" opacity="0.2" />
      <circle cx="140" cy="62" r="6" fill="#1a0b0d" />
      <circle cx="142" cy="60" r="1.8" fill="#fff" />
    </>
  )
}

function Snailfish() {
  return (
    <>
      <path d="M20 62 C60 56 110 40 150 42 C176 44 186 56 184 64 C182 74 168 82 148 82 C110 82 60 68 20 62 Z" fill="#f4d3cf" fillOpacity="0.8" />
      <path d="M40 60 C80 52 120 44 150 46" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" fill="none" />
      <path d="M30 62 C70 70 110 80 140 82" stroke="#e0a9a2" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
      <circle cx="164" cy="58" r="3.4" fill="#2a1414" />
      <path d="M176 66 q-4 3 -9 2" stroke="#c98a83" strokeWidth="1.2" fill="none" />
    </>
  )
}

function SeaPig() {
  return (
    <>
      {[60, 78, 96, 114, 132].map((x) => (
        <path key={x} d={`M${x} 86 q2 12 -2 18`} stroke="#e9a2ae" strokeWidth="6" strokeLinecap="round" fill="none" />
      ))}
      <ellipse cx="100" cy="68" rx="62" ry="26" fill="#f5b9c4" fillOpacity="0.9" />
      <ellipse cx="96" cy="58" rx="44" ry="8" fill="#ffffff" opacity="0.25" />
      {[[140, 44, 150, 24], [128, 44, 132, 22], [150, 50, 166, 34]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x1} ${y1} Q${x2 - 6} ${y2 + 6} ${x2} ${y2}`} stroke="#f5b9c4" strokeWidth="4" strokeLinecap="round" fill="none" />
      ))}
      <circle cx="160" cy="70" r="3" fill="#b5606f" />
    </>
  )
}

function Amphipod() {
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${60 + i * 16} 76 l-4 22`} stroke="#e8d9cf" strokeWidth="2" strokeLinecap="round" />
      ))}
      <path d="M36 80 C36 50 80 30 124 32 C154 34 172 46 178 60" stroke="#f1e4da" strokeWidth="22" strokeLinecap="round" fill="none" />
      {[56, 76, 96, 116, 136, 154].map((x, i) => (
        <path key={x} d={`M${x} ${52 - i * 2} l0 26`} stroke="#d6c2b5" strokeWidth="1.4" />
      ))}
      <path d="M178 58 C190 44 196 30 198 18 M176 62 C192 58 198 50 200 40" stroke="#e8d9cf" strokeWidth="1.4" fill="none" />
      <circle cx="170" cy="56" r="2.6" fill="#3a2a24" />
    </>
  )
}

function Tripod() {
  return (
    <>
      <path d="M0 112 H200" stroke="#3a4a5a" strokeWidth="2" />
      <path d="M86 58 L76 110 M120 60 L122 110 M44 56 L24 110" stroke="#b8c4ce" strokeWidth="1.6" />
      <path d="M150 50 C160 30 170 18 182 10 M152 52 C166 40 180 34 194 30" stroke="#b8c4ce" strokeWidth="1.2" fill="none" />
      <path d="M44 54 C80 42 140 42 172 50 C150 60 90 62 44 58 Z" fill="#8795a3" />
      <path d="M44 56 L30 48 L32 58 Z" fill="#6c7a88" />
      <circle cx="160" cy="49" r="1.8" fill="#0b0f14" />
    </>
  )
}

function Gulper() {
  return (
    <>
      <path className="deep-tail" d="M122 58 C90 62 60 40 34 58 C20 68 12 76 4 80" stroke="#1d1a24" strokeWidth="5" strokeLinecap="round" fill="none" />
      {glow(5, 80, 3, '#ff7ab8')}
      <path d="M118 46 L194 24 C198 24 198 28 196 30 L132 58 L196 92 C198 96 194 98 190 96 L118 70 Z" fill="#141119" />
      <path d="M132 58 L194 28 M132 58 L194 94" stroke="#5a2a48" strokeWidth="1.4" />
      <ellipse cx="116" cy="58" rx="16" ry="12" fill="#1d1a24" />
      <circle cx="124" cy="50" r="1.8" fill="#6a5a7a" />
    </>
  )
}

const KINDS = { angler: Angler, vampire: Vampire, dumbo: Dumbo, snailfish: Snailfish, seapig: SeaPig, amphipod: Amphipod, tripod: Tripod, gulper: Gulper }

export default function Deep({ variant, className = '' }) {
  const C = KINDS[variant]
  return (
    <svg className={`deep-creature deep-${variant} ${className}`} viewBox="-50 -15 300 150" fill="none" aria-hidden="true">
      {C && <C />}
    </svg>
  )
}
