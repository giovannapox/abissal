import { useMemo } from 'react'
import Planet from './Planet'
import Probe from './Probe'
import { rng } from '../utils/sky'

// Desenhos de cada época da linha do tempo, num quadro de -100 a 100.
function dots(n, seed, spread, fn) {
  const r = rng(seed)
  return Array.from({ length: n }, (_, i) => fn(r, i, spread))
}

const Svg = ({ children, label }) => (
  <svg viewBox="-100 -100 200 200" className="cz-time-svg" role="img" aria-label={label}>
    {children}
  </svg>
)

function BigBang() {
  return (
    <Svg label="Um ponto de luz que se expande">
      <defs>
        <radialGradient id="tb-bang">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".3" stopColor="#ffe9a8" />
          <stop offset=".6" stopColor="#ff8a3c" stopOpacity=".6" />
          <stop offset="1" stopColor="#7c4dff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="90" fill="url(#tb-bang)" className="cz-time-bang" />
      <circle r="8" fill="#fff" />
    </Svg>
  )
}

function Inflacao() {
  return (
    <Svg label="Uma grade que cresce de repente">
      <g className="cz-time-inflate" stroke="#b28cff" strokeOpacity=".5" fill="none">
        {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((v) => (
          <g key={v}>
            <line x1={v} y1="-90" x2={v} y2="90" />
            <line x1="-90" y1={v} x2="90" y2={v} />
          </g>
        ))}
      </g>
      {dots(40, 4, 80, (r, i) => (
        <circle key={i} cx={(r() - 0.5) * 170} cy={(r() - 0.5) * 170} r={1.5 + r() * 2} fill={r() < 0.5 ? '#ffd27a' : '#9fd0ff'} opacity=".8" className="cz-blink-soft" style={{ animationDelay: `${r() * 2}s` }} />
      ))}
    </Svg>
  )
}

function Plasma() {
  const pts = useMemo(() => dots(90, 9, 85, (r, i) => ({ x: (r() - 0.5) * 170, y: (r() - 0.5) * 170, c: ['#ff5a5a', '#5aff9a', '#5aa8ff'][i % 3], d: r() * 3 })), [])
  return (
    <Svg label="Partículas coloridas fervendo">
      <rect x="-100" y="-100" width="200" height="200" fill="#ffb36b" opacity=".12" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill={p.c} className="cz-time-jitter" style={{ animationDelay: `${p.d}s` }} />
      ))}
    </Svg>
  )
}

function Nucleos() {
  const nuc = (x, y, protons, neutrons, k) => (
    <g key={k} transform={`translate(${x} ${y})`} className="cz-breathe">
      {Array.from({ length: protons + neutrons }, (_, i) => {
        const a = (i / (protons + neutrons)) * Math.PI * 2
        const d = protons + neutrons > 1 ? 6 : 0
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r="6" fill={i < protons ? '#ff6a5a' : '#c9c2ff'} stroke="#000" strokeOpacity=".2" />
      })}
    </g>
  )
  return (
    <Svg label="Núcleos de hidrogênio e hélio">
      {nuc(-50, -40, 1, 0, 1)}
      {nuc(40, -55, 1, 0, 2)}
      {nuc(-10, 10, 2, 2, 3)}
      {nuc(55, 35, 1, 0, 4)}
      {nuc(-60, 50, 1, 1, 5)}
      <text x="-10" y="45" textAnchor="middle" className="cz-time-tag">hélio</text>
      <text x="-50" y="-58" textAnchor="middle" className="cz-time-tag">hidrogênio</text>
    </Svg>
  )
}

function Luz() {
  const cells = useMemo(() => dots(160, 12, 0, (r, i) => ({ x: (i % 16) * 12.5 - 100, y: Math.floor(i / 16) * 20 - 100, c: r() < 0.5 ? '#ff9a5a' : '#6f93ff', o: 0.25 + r() * 0.5 })), [])
  return (
    <Svg label="O mapa manchado da radiação cósmica de fundo">
      <defs>
        <clipPath id="tb-oval">
          <ellipse rx="95" ry="58" />
        </clipPath>
      </defs>
      <g clipPath="url(#tb-oval)" style={{ filter: 'blur(5px)' }}>
        {cells.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width="14" height="22" fill={c.c} opacity={c.o} />
        ))}
      </g>
      <ellipse rx="95" ry="58" fill="none" stroke="#fff" strokeOpacity=".3" />
    </Svg>
  )
}

function Trevas() {
  return (
    <Svg label="Nuvens escuras de gás">
      {dots(9, 21, 0, (r, i) => (
        <ellipse key={i} cx={(r() - 0.5) * 150} cy={(r() - 0.5) * 150} rx={20 + r() * 30} ry={12 + r() * 20} fill="#3a2f6b" opacity=".35" className="cz-breathe" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </Svg>
  )
}

function Estrelas() {
  return (
    <Svg label="Estrelas gigantes azuis acendendo">
      {dots(7, 33, 0, (r, i) => {
        const x = (r() - 0.5) * 150
        const y = (r() - 0.5) * 150
        const s = 6 + r() * 10
        return (
          <g key={i} className="cz-time-ignite" style={{ animationDelay: `${i * 0.35}s` }}>
            <circle cx={x} cy={y} r={s * 2.4} fill="#7aa6ff" opacity=".2" />
            <circle cx={x} cy={y} r={s} fill="#dfe8ff" />
          </g>
        )
      })}
    </Svg>
  )
}

function Galaxias() {
  return (
    <Svg label="Pequenas galáxias brilhantes">
      {dots(10, 41, 0, (r, i) => {
        const x = (r() - 0.5) * 160
        const y = (r() - 0.5) * 160
        return <ellipse key={i} cx={x} cy={y} rx={6 + r() * 10} ry={3 + r() * 5} transform={`rotate(${r() * 180} ${x} ${y})`} fill={r() < 0.5 ? '#ffd9a0' : '#b8c8ff'} opacity=".75" className="cz-blink-soft" style={{ animationDelay: `${r() * 3}s` }} />
      })}
    </Svg>
  )
}

function Hoje() {
  return (
    <div className="cz-time-planet">
      <Planet id="terra" />
      <span className="cz-time-here">você está aqui</span>
    </div>
  )
}

function TerraJovem() {
  return (
    <Svg label="A Terra jovem de lava e o impacto que formou a Lua">
      <defs>
        <radialGradient id="tb-lava" cx="40%" cy="40%">
          <stop offset="0" stopColor="#ffcf6b" />
          <stop offset=".5" stopColor="#e2541c" />
          <stop offset="1" stopColor="#5a1508" />
        </radialGradient>
      </defs>
      <circle r="60" fill="url(#tb-lava)" />
      <g className="cz-time-crack" stroke="#ffe9a8" strokeOpacity=".7" fill="none" strokeWidth="2">
        <path d="M-40,-20 L-10,-5 L5,-30 L30,-20" />
        <path d="M-30,25 L0,15 L20,35" />
      </g>
      <circle r="18" cx="78" cy="-62" fill="#a08a7a" className="cz-time-theia" />
    </Svg>
  )
}

function Vida() {
  return (
    <Svg label="Células microscópicas">
      {dots(8, 52, 0, (r, i) => {
        const x = (r() - 0.5) * 140
        const y = (r() - 0.5) * 140
        const s = 12 + r() * 14
        return (
          <g key={i} className="cz-time-wobble" style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${x}px ${y}px` }}>
            <ellipse cx={x} cy={y} rx={s} ry={s * 0.8} fill="#6fe0b0" opacity=".25" stroke="#8ff0c4" strokeOpacity=".7" />
            <circle cx={x + s * 0.2} cy={y - s * 0.1} r={s * 0.3} fill="#3fae84" opacity=".7" />
          </g>
        )
      })}
    </Svg>
  )
}

function Oxigenio() {
  return (
    <Svg label="Bolhas de oxigênio subindo de um mar verde">
      <rect x="-100" y="20" width="200" height="80" fill="#1f6b5a" opacity=".6" />
      <rect x="-100" y="-100" width="200" height="120" fill="#5fa8ff" opacity=".15" />
      {dots(18, 61, 0, (r, i) => (
        <circle key={i} cx={(r() - 0.5) * 180} cy={60} r={2 + r() * 4} fill="none" stroke="#dff6ff" strokeOpacity=".8" className="cz-time-bubble" style={{ animationDelay: `${r() * 4}s`, animationDuration: `${3 + r() * 3}s` }} />
      ))}
      <text y="88" textAnchor="middle" className="cz-time-tag">O₂</text>
    </Svg>
  )
}

function Cambriano() {
  return (
    <Svg label="Um trilobita">
      <g className="cz-time-swim">
        <ellipse rx="34" ry="52" fill="#8a6f55" />
        <path d="M-34,-20 Q-50,-40 -30,-50 M34,-20 Q50,-40 30,-50" stroke="#8a6f55" strokeWidth="6" fill="none" />
        {[-30, -18, -6, 6, 18, 30].map((y) => (
          <path key={y} d={`M-32,${y} Q0,${y + 6} 32,${y}`} stroke="#5a4535" strokeWidth="2.5" fill="none" />
        ))}
        <line x1="-12" y1="-50" x2="-12" y2="45" stroke="#5a4535" strokeWidth="2" />
        <line x1="12" y1="-50" x2="12" y2="45" stroke="#5a4535" strokeWidth="2" />
        <circle cx="-14" cy="-40" r="4" fill="#1a120c" />
        <circle cx="14" cy="-40" r="4" fill="#1a120c" />
      </g>
    </Svg>
  )
}

function Dinossauros() {
  return (
    <Svg label="Silhueta de um dinossauro de pescoço longo">
      <g className="cz-time-walk" fill="#6f8f5a">
        <ellipse cx="0" cy="20" rx="48" ry="26" />
        <path d="M30,10 Q60,-10 62,-60 Q64,-72 74,-70 Q84,-68 78,-58 Q70,-50 72,-10 Q74,15 48,30 Z" />
        <path d="M-44,20 Q-80,30 -96,10 Q-80,40 -40,38 Z" />
        <rect x="-34" y="36" width="12" height="34" rx="5" />
        <rect x="-10" y="38" width="12" height="32" rx="5" />
        <rect x="14" y="38" width="12" height="32" rx="5" />
        <rect x="32" y="34" width="12" height="36" rx="5" />
      </g>
      <line x1="-100" y1="72" x2="100" y2="72" stroke="#3a4a30" strokeWidth="2" />
    </Svg>
  )
}

function Asteroide() {
  return (
    <Svg label="Um asteroide caindo na Terra">
      <circle r="70" cy="40" fill="#1f5fae" />
      <path d="M-70,40 A70,70 0 0,1 70,40" fill="#4f9a5a" opacity=".5" />
      <g className="cz-time-impact">
        <path d="M95,-95 L28,-28" stroke="#ffcf6b" strokeWidth="10" strokeLinecap="round" opacity=".5" />
        <circle cx="24" cy="-24" r="9" fill="#7a6a5a" />
      </g>
      <circle cx="12" cy="-18" r="0" fill="#ffe9a8" className="cz-time-flash" />
    </Svg>
  )
}

function Humanos() {
  return (
    <Svg label="Mãos pintadas numa caverna">
      <rect x="-100" y="-100" width="200" height="200" fill="#6b4a32" opacity=".35" />
      {[
        [-40, -10, -15],
        [20, -30, 10],
        [45, 30, 25],
      ].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} fill="#d9733f" opacity=".85" className="cz-time-ignite" style={{ animationDelay: `${i * 0.5}s` }}>
          <ellipse rx="14" ry="17" cy="8" />
          {[-12, -5, 2, 9].map((fx, j) => (
            <rect key={j} x={fx - 3} y={-26 + Math.abs(j - 1.5) * 3} width="6" height="22" rx="3" />
          ))}
          <rect x="11" y="-4" width="6" height="18" rx="3" transform="rotate(35 14 5)" />
        </g>
      ))}
    </Svg>
  )
}

function Oceanos() {
  return (
    <Svg label="A Terra seca sob um Sol forte">
      <circle r="130" cx="-110" cy="-110" fill="#ffd27a" opacity=".35" />
      <circle r="55" cx="20" cy="20" fill="#b8865a" />
      <path d="M-20,0 Q10,-15 40,5" stroke="#8a5a3a" strokeWidth="3" fill="none" />
      {dots(10, 71, 0, (r, i) => (
        <path key={i} d={`M${(r() - 0.3) * 90},${-20 + r() * 30} q4,-10 0,-20 q-4,-10 0,-20`} stroke="#fff" strokeOpacity=".35" fill="none" className="cz-time-steam" style={{ animationDelay: `${r() * 3}s` }} />
      ))}
    </Svg>
  )
}

function Andromeda() {
  return (
    <div className="cz-time-merge">
      <span className="is-a">
        <Probe probe="galaxia" />
      </span>
      <span className="is-b">
        <Probe probe="galaxia" />
      </span>
    </div>
  )
}

function Gigante() {
  return (
    <Svg label="O Sol enorme e vermelho e a Terra pequenina">
      <defs>
        <radialGradient id="tb-giant" cx="40%" cy="40%">
          <stop offset="0" stopColor="#ffc4a0" />
          <stop offset=".6" stopColor="#e8501f" />
          <stop offset="1" stopColor="#7a1a08" />
        </radialGradient>
      </defs>
      <circle r="160" cx="-90" fill="#ff5a2a" opacity=".2" className="cz-breathe" />
      <circle r="130" cx="-90" fill="url(#tb-giant)" />
      <circle r="4" cx="70" cy="-10" fill="#6f8fb0" />
      <text x="70" y="10" textAnchor="middle" className="cz-time-tag">Terra?</text>
    </Svg>
  )
}

function AnaBranca() {
  return (
    <Svg label="Uma nebulosa colorida com uma estrela pequena no centro">
      <ellipse rx="80" ry="58" fill="none" stroke="#5fd0c0" strokeWidth="14" opacity=".4" className="cz-breathe" />
      <ellipse rx="60" ry="44" fill="none" stroke="#ff7aa8" strokeWidth="8" opacity=".45" className="cz-breathe" style={{ animationDelay: '1s' }} />
      <circle r="40" fill="#7a5fff" opacity=".15" />
      <circle r="5" fill="#fff" />
      <circle r="12" fill="#fff" opacity=".25" />
    </Svg>
  )
}

function Ultimas() {
  return (
    <Svg label="Poucas estrelas vermelhas se apagando">
      {dots(6, 81, 0, (r, i) => {
        const x = (r() - 0.5) * 150
        const y = (r() - 0.5) * 150
        return (
          <g key={i} className="cz-time-fade" style={{ animationDelay: `${i * 0.8}s` }}>
            <circle cx={x} cy={y} r="10" fill="#ff5a3a" opacity=".2" />
            <circle cx={x} cy={y} r="3.5" fill="#ff8a5a" />
          </g>
        )
      })}
    </Svg>
  )
}

function Fim() {
  return (
    <Svg label="Um último clarão no escuro">
      <circle r="3" fill="#cfe2ff" className="cz-time-last" />
    </Svg>
  )
}

const ARTS = {
  bigbang: BigBang,
  inflacao: Inflacao,
  plasma: Plasma,
  nucleos: Nucleos,
  luz: Luz,
  trevas: Trevas,
  estrelas: Estrelas,
  galaxias: Galaxias,
  'via-lactea': () => <Probe probe="galaxia" />,
  'meio-dia': Galaxias,
  sol: () => <Planet id="sol" />,
  'terra-jovem': TerraJovem,
  vida: Vida,
  oxigenio: Oxigenio,
  cambriano: Cambriano,
  dinossauros: Dinossauros,
  asteroide: Asteroide,
  humanos: Humanos,
  hoje: Hoje,
  oceanos: Oceanos,
  andromeda: Andromeda,
  gigante: Gigante,
  'ana-branca': AnaBranca,
  ultimas: Ultimas,
  buracos: () => <Probe probe="buraco-negro" />,
  fim: Fim,
}

export default function TimeArt({ art }) {
  const Art = ARTS[art]
  return <Art />
}
