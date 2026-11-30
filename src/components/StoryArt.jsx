import Titanic from './Titanic'

// Cenas animadas de naufrágios e mistérios (todas em 400×220).

const Seabed = ({ color = '#11171d' }) => (
  <path d="M0 184 C60 172 120 178 180 174 C260 168 330 160 400 172 V220 H0 Z" fill={color} />
)

const Beam = ({ d = 'M380 0 L140 180 L300 200 Z' }) => (
  <path className="titanic-beam" d={d} fill="#d9f0ff" opacity="0.12" />
)

function Endurance() {
  return (
    <>
      <Beam />
      <path d="M60 176 L72 132 L330 128 C346 128 356 140 352 176 Z" fill="#3a2a1c" />
      <path d="M72 132 L330 128" stroke="#8a6a4a" strokeWidth="2" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${80 + i * 22} 134 v38`} stroke="#2a1c12" strokeWidth="1.2" />
      ))}
      <path d="M130 130 L126 54 M210 128 L214 70 M290 128 L282 88" stroke="#4a3624" strokeWidth="4" strokeLinecap="round" />
      <path d="M126 70 L170 66 M214 82 L250 80" stroke="#4a3624" strokeWidth="2" />
      <path d="M214 70 L240 40" stroke="#4a3624" strokeWidth="3" strokeLinecap="round" />
      <text x="300" y="160" fontSize="11" fontWeight="700" letterSpacing="2" fill="#d9c27a" textAnchor="middle">
        ENDURANCE
      </text>
      <circle cx="300" cy="140" r="6" stroke="#d9c27a" strokeWidth="1.5" />
      {[100, 180, 250].map((x, i) => (
        <g key={x} className="fish-bob" style={{ animationDelay: `${-i}s` }}>
          <path d={`M${x} 182 q-4 -10 0 -16 q4 6 0 16`} fill="#e88fa0" opacity="0.8" />
        </g>
      ))}
      <Seabed />
    </>
  )
}

function Bismarck() {
  return (
    <>
      <Beam d="M20 0 L120 190 L280 180 Z" />
      <path d="M30 170 L40 140 L340 136 C360 136 378 148 384 170 Z" fill="#3a434c" />
      <path d="M40 140 L340 136 C360 136 378 148 384 160" stroke="#6b7782" strokeWidth="1.5" />
      <path d="M150 138 L156 108 L238 106 L244 136 Z" fill="#2c343c" />
      <path d="M184 106 L188 80 L210 80 L212 106 Z" fill="#262d34" />
      <path d="M198 80 L200 58" stroke="#262d34" strokeWidth="3" />
      {[70, 110, 270, 310].map((x) => (
        <circle key={x} cx={x} cy="140" r="9" fill="#0d1014" stroke="#56616c" strokeWidth="1.5" />
      ))}
      {[90, 160, 230, 300, 350].map((x, i) => (
        <path key={x} className="rusticle" d={`M${x} 150 q2 8 0 14`} stroke="#9a5a2c" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      <Seabed color="#141a20" />
    </>
  )
}

function Galleon() {
  return (
    <>
      <Beam />
      <g transform="rotate(-8 200 150)">
        <path d="M70 160 Q66 120 90 112 L310 112 Q336 116 340 140 L320 170 Z" fill="#4a2f1c" />
        <path d="M290 112 L300 84 L340 92 L336 116 Z" fill="#5a3a22" />
        <path d="M150 112 L146 40 M230 112 L236 56" stroke="#3a2414" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={110 + i * 30} y="126" width="10" height="7" rx="2" fill="#1a0f08" />
        ))}
      </g>
      <g className="treasure">
        <rect x="200" y="166" width="46" height="24" rx="3" fill="#6a4320" stroke="#c9a14a" strokeWidth="2" />
        <path d="M200 170 Q223 150 246 170" fill="#7a5028" stroke="#c9a14a" strokeWidth="2" />
        <circle cx="223" cy="164" r="22" fill="#ffd36b" opacity="0.18" className="deep-glow" />
      </g>
      {[[168, 190], [180, 194], [262, 192], [276, 188], [150, 186], [290, 194]].map(([x, yy], i) => (
        <ellipse key={i} cx={x} cy={yy} rx="5" ry="2.4" fill="#ffd36b" className="deep-glow" style={{ animationDelay: `${-i * 0.3}s` }} />
      ))}
      <Seabed />
    </>
  )
}

function Antikythera() {
  const teeth = Array.from({ length: 24 }, (_, i) => i * 15)
  return (
    <>
      <Beam d="M400 0 L150 160 L300 190 Z" />
      <g className="gear" style={{ transformOrigin: '200px 100px' }}>
        <circle cx="200" cy="100" r="58" fill="#3f6b52" stroke="#8fc4a0" strokeWidth="2" />
        {teeth.map((a) => (
          <rect key={a} x="196" y="34" width="8" height="12" fill="#3f6b52" stroke="#8fc4a0" strokeWidth="1" transform={`rotate(${a} 200 100)`} />
        ))}
        <circle cx="200" cy="100" r="40" fill="none" stroke="#8fc4a0" strokeOpacity="0.5" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d="M200 100 L200 62" stroke="#8fc4a0" strokeWidth="3" transform={`rotate(${a} 200 100)`} />
        ))}
        <circle cx="200" cy="100" r="8" fill="#8fc4a0" />
      </g>
      <g className="gear reverse" style={{ transformOrigin: '296px 74px' }}>
        <circle cx="296" cy="74" r="22" fill="#355c46" stroke="#8fc4a0" strokeWidth="1.5" />
        {teeth.filter((_, i) => i % 2 === 0).map((a) => (
          <rect key={a} x="293" y="48" width="6" height="7" fill="#355c46" transform={`rotate(${a} 296 74)`} />
        ))}
      </g>
      {[70, 330].map((x) => (
        <path key={x} d={`M${x} 186 q-14 -10 -10 -34 q2 -10 8 -14 h4 q6 4 8 14 q4 24 -10 34 Z`} fill="#a0603a" opacity="0.85" />
      ))}
      <Seabed />
    </>
  )
}

function Liner() {
  return (
    <>
      <Beam d="M0 0 L150 190 L300 170 Z" />
      <path d="M260 186 L290 120 L330 110 L370 130 L400 180 V200 H250 Z" fill="#2a3036" />
      <g transform="rotate(10 160 150)">
        <path d="M30 170 L40 132 L280 128 C296 128 308 138 312 166 Z" fill="#2c2422" />
        <path d="M40 132 L280 128" stroke="#a08070" strokeWidth="1.5" />
        <path d="M100 130 L104 108 L220 106 L224 128 Z" fill="#3a302c" />
        <path d="M150 106 L154 78 L178 78 L180 106 Z" fill="#5a2a22" />
        <path d="M150 86 L180 86" stroke="#1a1414" strokeWidth="4" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={56 + i * 20} cy="142" r="2" fill="#0a0808" stroke="#8a6a5a" strokeWidth="0.8" />
        ))}
      </g>
      <Seabed color="#161c22" />
    </>
  )
}

function Bloop() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} className="bloop-ring" cx="200" cy="120" r="30" stroke="#7fd8ff" strokeWidth="2" fill="none" style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
      <path d="M150 120 Q160 96 170 120 T190 120 T210 120 T230 120 T250 120" stroke="#bfeaff" strokeWidth="3" fill="none" className="ta-wave" />
      <path d="M300 40 L330 20 L372 30 L388 56 L344 64 Z" fill="#e6f4ff" opacity="0.9" />
      <path d="M300 40 L344 64 L388 56 L360 92 L316 80 Z" fill="#9fc8e8" opacity="0.6" />
      <path d="M0 60 H400" stroke="#bfeaff" strokeOpacity="0.2" />
      <text x="200" y="200" fontSize="14" fill="#bfeaff" textAnchor="middle" letterSpacing="3">
        BLOOP
      </text>
    </>
  )
}

function Bermuda() {
  return (
    <>
      <path d="M200 26 L330 190 H70 Z" fill="#0b2a4a" stroke="#7fb8ff" strokeWidth="2" strokeDasharray="6 6" className="bermuda-dash" />
      <g className="gear" style={{ transformOrigin: '200px 130px' }}>
        <circle cx="200" cy="130" r="30" fill="none" stroke="#7fb8ff" strokeOpacity="0.6" />
        <path d="M200 96 L208 130 L200 164 L192 130 Z" fill="#ff8a6a" />
        <path d="M166 130 L200 122 L234 130 L200 138 Z" fill="#7fb8ff" />
      </g>
      <path d="M90 60 l24 -6 l-6 6 l14 2 l-14 4 l6 6 Z" fill="#e6f4ff" className="ta-drift" />
      <path d="M296 70 h30 l-4 8 h-22 Z M306 70 v-12 l12 6 Z" fill="#e6f4ff" className="ta-drift slow" />
    </>
  )
}

function Megalodon() {
  return (
    <>
      <path className="swim" d="M20 110 C80 60 200 50 300 70 C350 80 386 96 398 110 C380 124 340 136 290 140 C190 150 80 140 20 110 Z M40 110 L0 70 L10 110 L0 150 Z" fill="#2a3644" />
      <path d="M180 66 L200 20 L232 66 Z" fill="#2a3644" />
      <path d="M330 118 C350 126 372 124 392 114" stroke="#0a0e14" strokeWidth="2" />
      <circle cx="356" cy="100" r="3" fill="#000" />
      <g transform="translate(150 150)">
        <path d="M0 0 h14 v4 h-14 Z" fill="#ffd36b" />
        <circle cx="18" cy="2" r="3" fill="#ffd36b" />
        <path d="M-2 2 l-6 -3 M-2 2 l-6 3" stroke="#ffd36b" strokeWidth="1.5" />
      </g>
      <text x="150" y="176" fontSize="10" fill="#ffd36b">mergulhador, para comparar</text>
    </>
  )
}

function Milky() {
  return (
    <>
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={(i * 53) % 400} cy={(i * 19) % 90} r="1.2" fill="#fff" className="ta-glow" style={{ animationDelay: `${-i * 0.3}s` }} />
      ))}
      <rect x="0" y="110" width="400" height="110" fill="#bff7ff" opacity="0.18" className="milky-glow" />
      <path d="M0 110 C60 104 120 116 180 110 S300 104 400 112 V220 H0 Z" fill="#9ff0ff" opacity="0.25" className="milky-glow" />
      <path d="M150 108 L170 92 H250 L270 108 Z" fill="#0a1620" />
      <path d="M200 92 V62 M200 70 L224 84" stroke="#0a1620" strokeWidth="2" />
    </>
  )
}

function Rogue() {
  return (
    <>
      <path className="rogue-wave" d="M0 200 C60 196 100 180 140 140 C170 100 190 40 250 30 C300 24 320 60 300 80 C290 60 270 56 256 70 C236 96 250 150 300 170 C340 186 380 190 400 190 V220 H0 Z" fill="#1b6aa8" />
      <path d="M250 30 C300 24 320 60 300 80 C290 60 270 56 256 70" fill="#e6f4ff" opacity="0.7" />
      <path d="M40 196 L56 184 H96 L106 196 Z" fill="#0a1620" />
      <path d="M76 184 V164" stroke="#0a1620" strokeWidth="2" />
      <text x="330" y="120" fontSize="12" fill="#bfeaff" textAnchor="middle">25,6 m</text>
      <path d="M352 30 V200" stroke="#bfeaff" strokeOpacity="0.5" strokeDasharray="3 4" />
    </>
  )
}

function Brine() {
  return (
    <>
      <Beam d="M400 0 L120 160 L330 180 Z" />
      <path d="M0 150 C60 140 100 146 120 150 L300 152 C330 146 360 140 400 146 V220 H0 Z" fill="#1a2028" />
      <ellipse cx="210" cy="160" rx="100" ry="14" fill="#4a6a8a" className="milky-glow" />
      <ellipse cx="210" cy="158" rx="90" ry="8" fill="#9fc4e0" opacity="0.4" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2
        return <ellipse key={i} cx={210 + Math.cos(a) * 104} cy={160 + Math.sin(a) * 16} rx="5" ry="3" fill="#3a3024" />
      })}
      <path d="M90 140 q6 -20 2 -40" stroke="#e88fa0" strokeWidth="2" className="fish-bob" />
    </>
  )
}

const ARTS = { endurance: Endurance, bismarck: Bismarck, galleon: Galleon, antikythera: Antikythera, liner: Liner, bloop: Bloop, bermuda: Bermuda, megalodon: Megalodon, milky: Milky, rogue: Rogue, brine: Brine }

export default function StoryArt({ id }) {
  if (id === 'titanic') return <Titanic />
  const A = ARTS[id]
  return (
    <svg className="titanic story-art" viewBox="0 0 400 220" fill="none" aria-hidden="true">
      {A && <A />}
    </svg>
  )
}
