// Ilustrações animadas dos temas (oceano, zonas, ameaças, como ajudar).

function Ocean() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <circle cx="100" cy="60" r="46" fill="#0b3a66" stroke="#5fd4ff" strokeOpacity=".5" />
      <clipPath id="ta-globe">
        <circle cx="100" cy="60" r="46" />
      </clipPath>
      <g clipPath="url(#ta-globe)">
        <path className="ta-drift" d="M40 40c12-8 22 4 34-2s18-12 30-4 24 10 36 2 22-6 30 0v6c-10-4-20 6-32 2s-20-12-32-4-22 8-34 2-22-4-32 2z" fill="#2f9e74" opacity=".8" />
        <path className="ta-drift slow" d="M30 74c16-6 26 6 40 0s20-10 34-2 26 8 40 0 24-4 36 4v8c-12-6-24 2-36-2s-22-10-36-2-26 6-40 0-24-4-38 2z" fill="#2f9e74" opacity=".6" />
        <rect x="54" y="88" width="92" height="20" fill="#5fd4ff" opacity=".15" className="ta-wave" />
      </g>
      <circle cx="100" cy="60" r="54" stroke="#5fd4ff" strokeOpacity=".2" fill="none" className="ta-orbit" />
    </svg>
  )
}

function Zones() {
  const bands = ['#1b7fc4', '#0d3f73', '#061c38', '#030d1d', '#01050c']
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      {bands.map((c, i) => (
        <rect key={c} x="40" y={10 + i * 20} width="120" height="20" fill={c} rx={i === 0 ? 6 : 0} />
      ))}
      <path d="M40 10h120" stroke="#bfe6ff" strokeOpacity=".6" />
      <circle cx="100" cy="14" r="5" fill="#7fb8ff" className="ta-dive" />
      {[56, 78, 132, 146].map((x, i) => (
        <circle key={x} cx={x} cy={78 + (i % 2) * 22} r="1.6" fill="#9fffe0" className="ta-glow" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
    </svg>
  )
}

function Threats() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <path d="M100 14 L152 104 H48 Z" fill="#3a1410" stroke="#ff8a6a" strokeWidth="2" strokeLinejoin="round" />
      <path d="M100 44 v30" stroke="#ff8a6a" strokeWidth="6" strokeLinecap="round" className="ta-blink" />
      <circle cx="100" cy="88" r="4" fill="#ff8a6a" className="ta-blink" />
      <path d="M20 108c14-6 26 6 40 0s26-6 40 0 26 6 40 0 26-6 40 0" stroke="#ff8a6a" strokeOpacity=".4" strokeWidth="2" fill="none" className="ta-wave" />
    </svg>
  )
}

function Help() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <clipPath id="ta-heart">
        <path d="M100 104 C60 78 42 60 42 40 C42 24 54 14 68 14 C82 14 92 22 100 34 C108 22 118 14 132 14 C146 14 158 24 158 40 C158 60 140 78 100 104 Z" />
      </clipPath>
      <path d="M100 104 C60 78 42 60 42 40 C42 24 54 14 68 14 C82 14 92 22 100 34 C108 22 118 14 132 14 C146 14 158 24 158 40 C158 60 140 78 100 104 Z" fill="#06321f" stroke="#5fe3a1" strokeWidth="2" />
      <g clipPath="url(#ta-heart)">
        <path className="ta-fill" d="M20 64c14-6 26 6 40 0s26-6 40 0 26 6 40 0 26-6 40 0v60H20z" fill="#5fe3a1" opacity=".55" />
      </g>
    </svg>
  )
}

function Sizes() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <path d="M10 104 H190" stroke="#ffd36b" strokeOpacity=".5" />
      {[10, 50, 90, 130, 170].map((x) => (
        <path key={x} d={`M${x} 100 v8`} stroke="#ffd36b" strokeOpacity=".6" />
      ))}
      <path className="ta-drift slow" d="M20 80 C40 58 110 50 150 58 C170 62 182 72 186 80 C176 90 150 96 120 96 C80 98 40 94 20 80 Z M24 80 L6 66 L10 80 L6 94 Z" fill="#2f6fa8" />
      <g transform="translate(160 66)">
        <circle cx="4" cy="4" r="4" fill="#ffd36b" />
        <path d="M0 10 h8 v18 h-8 Z" fill="#ffd36b" />
      </g>
      <path d="M150 40 l6 -6 l6 6 M156 34 v20" stroke="#ffd36b" strokeWidth="2" fill="none" className="ta-blink" />
    </svg>
  )
}

function Wrecks() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <path d="M200 0 L70 100 L150 112 Z" fill="#d9f0ff" opacity=".12" className="ta-blink" />
      <path d="M0 104 C40 96 80 102 120 98 C160 94 180 100 200 98 V120 H0 Z" fill="#1a2028" />
      <g transform="rotate(-10 100 84)">
        <path d="M30 96 L36 74 L160 70 C170 70 178 78 176 96 Z" fill="#4a3226" stroke="#ffc89a" strokeOpacity=".6" />
        <path d="M80 72 L82 40 M120 70 L124 50" stroke="#ffc89a" strokeOpacity=".7" strokeWidth="2" />
      </g>
      {[60, 110, 150].map((x, i) => (
        <circle key={x} cx={x} cy={50 - i * 10} r={2 + i} stroke="#bfeaff" fill="none" className="ta-glow" style={{ animationDelay: `${-i * 0.5}s` }} />
      ))}
    </svg>
  )
}

function Brasil() {
  return (
    <svg viewBox="0 0 200 120" className="topic-art" aria-hidden="true">
      <path d="M40 6 L52 18 L74 22 L104 30 L130 40 L136 52 L130 64 L122 80 L110 92 L96 100 L84 114 L0 114 L0 6 Z" fill="#1d5a40" />
      <path d="M40 6 L52 18 L74 22 L104 30 L130 40 L136 52 L130 64 L122 80 L110 92 L96 100 L84 114" stroke="#fff3a0" strokeWidth="2" fill="none" />
      {[[136, 52], [126, 74], [100, 96]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="8" fill="#5fe3a1" opacity=".25" className="ta-glow" style={{ animationDelay: `${-i * 0.6}s` }} />
          <circle cx={x} cy={y} r="3.5" fill="#5fe3a1" />
        </g>
      ))}
      <circle cx="170" cy="50" r="3" fill="#5fe3a1" />
      <path d="M150 20 c10 -6 20 6 30 0" stroke="#7fd8ff" strokeOpacity=".5" fill="none" className="ta-wave" />
    </svg>
  )
}

const ART = { oceano: Ocean, zonas: Zones, ameacas: Threats, 'como-ajudar': Help, tamanhos: Sizes, naufragios: Wrecks, brasil: Brasil }

export default function TopicArt({ id }) {
  const A = ART[id]
  return A ? <A /> : null
}
